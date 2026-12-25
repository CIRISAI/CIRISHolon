;; =====================================================================================================
;; 9k_law5.wat -- tier S5l, the molecule's law: a bank of laws and one call that lays one.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The window's molecules move by a law that stands in tables: how far apart a molecule's balls stand, how heavy
;;   they are, what charge each carries, and what two balls do to each other. This fragment keeps a bank of such
;;   laws. One call reads a law's record and writes the tables from it, and the next scene moves by that law. The
;;   kernel boots with the first record. In the second a ball weighs as many protons as its nucleus holds threes of
;;   words. Another call lays two molecules at places written in a table and asks what the law says of them.
;;
;; WHY IT EXISTS.
;;   It is the third step up from the hadron (briefs/LAW.md, the research lead's word of 2026-12-25): the water
;;   molecule's numbers come from the tiers below. Record 0 is TIP3P. Record 1 takes its masses from the hadron's
;;   count, its shape and its charge from the atom's solve of one molecule, and its walls and contacts from the
;;   engine's record of 65 pairs of molecules. Tests L0 to L9, gate5l.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule."
;;   Straight line step 11 (a closed set's mass is its count of words): record 1's masses. Nothing here is drawn.
;;
;; LEAN.
;;   WordCost.lean, `count_when_no_share`: a set's mass over another's is the ratio of their counts of words;
;;   $l_law takes a site's mass so, by S3c's count.
;;
;; SPEC.    engine/kernel/briefs/LAW.md, B2 to B4 and B7 to B10.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/law.rs, `Mirror`: `l_law`, `l_dimer`, `l_exp`, `l_now`,
;;          `l_off`, `l_refusals`, `l_why`, `l_digest`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $LW5     0x53F0000, 256 bytes: llaw i32 @0 (the record laid last), loff i32 @4 (the columns it left out),
;;            lrefusals i32 @8, lwhy i32 @12; bytes 16 to 255 are zero and no call writes them. All 0 at the boot of
;;            the module; m_boot, k_reset, k_column and S5's inits leave the four words.
;;   $LBANK5  0x53F0100, 672 bytes, generated (9l_table5l.wat), read only: count i32 @0, size i32 @4, and record k
;;            at 32 + 320 k: id i32 @0, cols i32 @4, the (Z, A) of sites 0, 1 and 2, two i32 each, @8, @16 and @24,
;;            unit_e f64 @32 (kJ/mol), unit_l @40 (angstrom), dt @48 (ps), coul @56, rc @64, band @72, q0 @80,
;;            q1 @88, the declared masses m0, m1, m2 @96, @104, @112 (u), oh @120, sinh @128, cosh @136, sigma @144,
;;            eps @152, x6 @160, x12 @168; slot s = 0, 1, 2 (O-O, H-O, H-H) at 176 + 32 s: a, b, p, c, four f64;
;;            fq i32 @272, fseam i32 @276; 40 zero bytes. Its numbers are in the record's own units.
;;   $LNODE5  0x53F1000, 9,424 bytes, generated (9l_table5l.wat), read only: count i32 @0, law i32 @4, unit f64 @8
;;            (angstrom), and dimer k at 64 + 144 k: eighteen f64, two molecules' O, H, H, each x, y, z.
;;   Written but owned by S5 (99_water5.wat): the first 32 bytes of $CONST5, rows 0 and 1 of $SPECIES5, rows 0, 1, 4,
;;   5 and 6 of $TERM5, row 0 of $MOLTYPE5, and the globals m_MO, m_MH, m_OH and m_DT; under l_dimer the header's 640
;;   to 967, every region that S5's zeroing clears, and S0's ledger_count @60 of $HEAD0.
;;   Read but owned by others: S3's nuclei $NUC3 (96_table3n.wat): count i32 @0, rows of 32 bytes from @64: Z i32
;;   @0, A i32 @4; S4's exponential table $EXP4 (98_table4.wat): INV f64 @0, LN2HI @8, LN2LO @16, C2 to C5 @24 to
;;   @48, 128 rows of 16 bytes from @64: T f64 @0, Tlo f64 @8.
;;
;; CALLS.     99_water5.wat: $m_zero, $m_zero_regions, $m_fnv, $m_fnv_on, $m_mol, $m_bond, $m_nsites, $m_ncons,
;;            $m_term, $m_ext, $m_tables_bad, $m_type_bad, $m_refuse, $m_forces, $m_ekin, $m_pax.
;;            95c_closed3.wat: $c3_count, which is its $c_count. build_s5l.sh reads that fragment's prefix c_ as
;;            c3_, because the clock's fragment (9d_clock5.wat) has a $c_count of its own, the leaves of a mesh.
;;            Reads globals $HEAD0, $R5 and the bases above (00_memory).
;; CALLED BY. nothing.
;; EXPORTS.   l_law, l_exp, l_dimer, l_now, l_off, l_refusals, l_why, l_digest.
;; CERTIFIED. engine/kernel/S5L_RESULTS.md; pins5l.json, pins5l.sha256; gate5l.mjs, plants5l.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   A call judges its refusals in the order of their codes, before it writes anything, and a refused call moves no
;;   digest. Each product and each sum has the grouping of LAW.md B4 and B8. A mass is the count, or the record's
;;   declared word at (0, 0): the table of nuclei says which nuclei there are and gives no mass.
;;
;; CONSTANTS.
;;   320, 32     a record's bytes and the bank's head; 144, 64 a dimer's bytes and the head of the dimers' table;
;;               9,424 = 64 + 65 x 144, that table whole.
;;   7           the species of a row that applies to no site pair.
;;   16.0        the largest shift of a dimer's second molecule on an axis, angstrom.
;;   8, 64.0, -32.0, 32.0   a dimer's scene: its number, its side, its floor and its ceiling, angstrom.
;;   640, 328, 812          S5's header block: where it starts, its bytes, and init_refusals5 in it.
;;   -708.0, 709.0          S4's exponential: 0.0 at the first and under, a trap over the second.
;;   127, 7, 1023, 52       its 128 rows' mask and shift, a double's exponent bias and its mantissa's bits.
;;   255, 8, 0x100000001b3  FNV-1a 64: a byte's mask and its bits, and the prime ($m_fnv has the offset basis).
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $l_refuse(code) -> i32: count a refused call and keep its code (LAW.md B10; referee `Mirror::l_law`).
;;   code: 1 the record's index, 2 a live scene, 3 the record's hash, 4 the mask, 5 a nucleus, 6 the type row, 7 the
;;   dimer's index, 8 the dimers' hash, 9 the dimers' law, 10 S5's tables, 11 the shift, 12 the box.
;; Result: -1, what a refused l_law returns. Reads and writes lrefusals; writes lwhy.
(func $l_refuse (param $code i32) (result i32)
  (i32.store offset=8 (global.get $LW5) (i32.add (i32.load offset=8 (global.get $LW5)) (i32.const 1)))  ;; lrefusals
  (i32.store offset=12 (global.get $LW5) (local.get $code))  ;; lwhy
  (i32.const -1))

;; $l_nuc(z, a) -> i32: the row of S3's nuclei that holds both z and a, rows 0 to count - 1 ascending by that table's
;; own count and no other bound (LAW.md B4, code 5).
;;   z: protons. a: nucleons.
;; Result: the row's address; 0 for none. Reads NUC3.
(func $l_nuc (param $z i32) (param $a i32) (result i32)
  (local $i i32) (local $row i32)
  ;; one pass: row i
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (i32.load offset=0 (global.get $NUC3))))  ;; count
      (local.set $row (i32.add (i32.add (global.get $NUC3) (i32.const 64)) (i32.shl (local.get $i) (i32.const 5))))
      (if (i32.and
            (i32.eq (i32.load offset=0 (local.get $row)) (local.get $z))
            (i32.eq (i32.load offset=4 (local.get $row)) (local.get $a)))
        (then (return (local.get $row))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (i32.const 0))

;; $l_tied(c, a, b) -> i32: 1 when type row 0's constraint c is on sites a and b in that order (LAW.md B4, code 6).
;;   c: 0 to 2. a, b: sites. Reads MOLTYPE5.
(func $l_tied (param $c i32) (param $a i32) (param $b i32) (result i32)
  (local $ra i32) (local $rb i32) (local $dist f64)
  (call $m_bond (global.get $MOLTYPE5) (local.get $c))
  (local.set $dist) (local.set $rb) (local.set $ra)
  (i32.and (i32.eq (local.get $ra) (local.get $a)) (i32.eq (local.get $rb) (local.get $b))))

;; $l_row_bad() -> i32: 1 unless type row 0 is a molecule a law can take: three sites and the three constraints
;; (0, 1), (0, 2), (1, 2) in that order (LAW.md B4, code 6). Reads MOLTYPE5.
(func $l_row_bad (result i32)
  (if (i32.ne (call $m_nsites (global.get $MOLTYPE5)) (i32.const 3)) (then (return (i32.const 1))))
  (if (i32.ne (call $m_ncons (global.get $MOLTYPE5)) (i32.const 3)) (then (return (i32.const 1))))
  (i32.eqz
    (i32.and
      (i32.and
        (call $l_tied (i32.const 0) (i32.const 0) (i32.const 1))
        (call $l_tied (i32.const 1) (i32.const 0) (i32.const 2)))
      (call $l_tied (i32.const 2) (i32.const 1) (i32.const 2)))))

;; $l_fnv8(h, w) -> i64: FNV-1a 64 continued from h over the eight bytes of w, the low byte first (LAW.md B9).
;;   h: the hash so far. w: a double's bits. Reads and writes nothing.
(func $l_fnv8 (param $h i64) (param $w i64) (result i64)
  (local $i i32)
  ;; one pass: one byte
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (i32.const 8)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.and (local.get $w) (i64.const 255))) (i64.const 0x100000001b3)))
      (local.set $w (i64.shr_u (local.get $w) (i64.const 8)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (local.get $h))

;; ---------------------------------------------------------------------------------------------
;; LAW.md B4: the call that lays a law

;; $l_law(k, off, fnv) -> i32 (export "l_law"): LAY A LAW. Write the tables that S5's step reads, and the text's four
;; constants, from the bank's record k with the columns of off left out (LAW.md B4; referee `Mirror::l_law`).
;;   k: the record. off: a bit for each column left out, among the record's cols: bit 0 the field, 1 Lennard-Jones,
;;   2, 3 and 4 the walls of slots 0, 1 and 2, 5 and 6 the contacts of slots 1 and 2. fnv: the FNV-1a 64 of the
;;   record's 320 bytes.
;; Result: 0; -1 when refused, by the first code that holds: 1 k is not under the bank's count; 2 a scene is live; 3
;; the record's hash is not fnv; 4 off holds a bit that cols does not; 5 a site's (Z, A) is not (0, 0) and S3's table
;; has no such nucleus; 6 type row 0 is not a molecule of three sites tied as water's.
;; Reads LBANK5, NUC3, n5, MOLTYPE5's row 0. Writes CONST5's first four words, SPECIES5's rows 0 and 1, TERM5's rows
;; 0, 1, 4, 5 and 6, MOLTYPE5's row 0, m_MO, m_MH, m_OH, m_DT, llaw, loff.
;; Must not break: every refusal is judged before the first store; each product's grouping; a row's flags and the type
;; row's counts, species and sites are left as they stand where B4 leaves them.
(func $l_law (export "l_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32)
  (local $code i32) (local $rec i32) (local $on i32) (local $i i32) (local $s i32) (local $site i32)
  (local $z i32) (local $a i32) (local $t i32) (local $row i32) (local $slot i32) (local $wall i32) (local $cont i32)
  (local $E f64) (local $L f64) (local $doh f64) (local $mass f64)
  ;; the refusals: code holds the one that is judged, and 0 when none stands
  (block $judged
    (local.set $code (i32.const 1))
    (br_if $judged (i32.ge_u (local.get $k) (i32.load offset=0 (global.get $LBANK5))))  ;; count
    (local.set $rec (i32.add (i32.add (global.get $LBANK5) (i32.const 32)) (i32.mul (local.get $k) (i32.const 320))))
    (local.set $code (i32.const 2))
    (br_if $judged (i32.ne (i32.load offset=640 (global.get $HEAD0)) (i32.const 0)))  ;; n5
    (local.set $code (i32.const 3))
    (br_if $judged (i64.ne (call $m_fnv (local.get $rec) (i32.const 320)) (local.get $fnv)))
    (local.set $code (i32.const 4))
    (br_if $judged
      (i32.ne
        (i32.and (local.get $off) (i32.xor (i32.load offset=4 (local.get $rec)) (i32.const -1)))  ;; cols
        (i32.const 0)))
    (local.set $code (i32.const 5))
    ;; one pass: site i's nucleus
    (block $asked
      (loop $ask
        (br_if $asked (i32.ge_u (local.get $i) (i32.const 3)))
        (local.set $site (i32.add (local.get $rec) (i32.shl (local.get $i) (i32.const 3))))
        (local.set $z (i32.load offset=8 (local.get $site)))
        (local.set $a (i32.load offset=12 (local.get $site)))
        (if (i32.or (local.get $z) (local.get $a))
          (then (br_if $judged (i32.eqz (call $l_nuc (local.get $z) (local.get $a))))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $ask)))
    (local.set $code (i32.const 6))
    (br_if $judged (call $l_row_bad))
    (local.set $code (i32.const 0)))
  (if (local.get $code) (then (return (call $l_refuse (local.get $code)))))
  ;; the columns laid, and the record's units: E kJ/mol, L angstrom
  (local.set $on
    (i32.and (i32.load offset=4 (local.get $rec)) (i32.xor (local.get $off) (i32.const -1))))  ;; cols
  (local.set $E (f64.load offset=32 (local.get $rec)))  ;; unit_e
  (local.set $L (f64.load offset=40 (local.get $rec)))  ;; unit_l
  ;; 1. CONST5: sinh, cosh, x6 and x12 as the record has them
  (f64.store offset=0 (global.get $CONST5) (f64.load offset=128 (local.get $rec)))  ;; sinh
  (f64.store offset=8 (global.get $CONST5) (f64.load offset=136 (local.get $rec)))  ;; cosh
  (f64.store offset=16 (global.get $CONST5) (f64.load offset=160 (local.get $rec)))  ;; x6
  (f64.store offset=24 (global.get $CONST5) (f64.load offset=168 (local.get $rec)))  ;; x12
  ;; 2. SPECIES5: the first site's charge q0 on row 0 and the other two's q1 on row 1, with the record's label fq
  (f64.store offset=0 (global.get $SPECIES5) (f64.load offset=80 (local.get $rec)))  ;; row 0's charge
  (i32.store offset=8 (global.get $SPECIES5) (i32.load offset=272 (local.get $rec)))  ;; row 0's flags
  (f64.store offset=16 (global.get $SPECIES5) (f64.load offset=88 (local.get $rec)))  ;; row 1's charge
  (i32.store offset=24 (global.get $SPECIES5) (i32.load offset=272 (local.get $rec)))  ;; row 1's flags
  ;; 3. TERM5 row 0, the field, kind 1: every pair of species when bit 0 is laid, else none; p0 = coul (E L); p1 =
  ;; rc L; its flags are left
  (local.set $row (global.get $TERM5))
  (local.set $t (select (i32.const -1) (i32.const 7) (i32.and (local.get $on) (i32.const 1))))
  (i32.store offset=0 (local.get $row) (i32.const 1))  ;; kind
  (i32.store offset=4 (local.get $row) (local.get $t))  ;; ta
  (i32.store offset=8 (local.get $row) (local.get $t))  ;; tb
  (f64.store offset=16 (local.get $row)
    (f64.mul (f64.load offset=56 (local.get $rec)) (f64.mul (local.get $E) (local.get $L))))  ;; p0
  (f64.store offset=24 (local.get $row) (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))  ;; p1
  (f64.store offset=32 (local.get $row) (f64.const 0.0))  ;; p2
  (f64.store offset=40 (local.get $row) (f64.const 0.0))  ;; p3
  (f64.store offset=48 (local.get $row) (f64.const 0.0))  ;; p4
  (f64.store offset=56 (local.get $row) (f64.const 0.0))  ;; p5
  ;; 4. TERM5 row 1, Lennard-Jones, kind 2: O on O when bit 1 is laid, else no pair; p0 = sigma L; p1 = eps E; p2 =
  ;; rc L; p3 = x6; p4 = x12; its flags are left
  (local.set $row (i32.add (global.get $TERM5) (i32.const 64)))
  (local.set $t (select (i32.const 0) (i32.const 7) (i32.and (local.get $on) (i32.const 2))))
  (i32.store offset=0 (local.get $row) (i32.const 2))  ;; kind
  (i32.store offset=4 (local.get $row) (local.get $t))  ;; ta
  (i32.store offset=8 (local.get $row) (local.get $t))  ;; tb
  (f64.store offset=16 (local.get $row) (f64.mul (f64.load offset=144 (local.get $rec)) (local.get $L)))  ;; p0
  (f64.store offset=24 (local.get $row) (f64.mul (f64.load offset=152 (local.get $rec)) (local.get $E)))  ;; p1
  (f64.store offset=32 (local.get $row) (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))  ;; p2
  (f64.store offset=40 (local.get $row) (f64.load offset=160 (local.get $rec)))  ;; p3
  (f64.store offset=48 (local.get $row) (f64.load offset=168 (local.get $rec)))  ;; p4
  (f64.store offset=56 (local.get $row) (f64.const 0.0))  ;; p5
  ;; 5. TERM5 rows 4, 5 and 6, the seam, kind 5: one pass lays slot s = 0, 1, 2, that is O-O, H-O, H-H, on row 4 + s.
  ;; The slot's wall is bit 2 + s; its contact is bit 4 + s, and slot 0 has none. With neither the row is zero
  (block $laid
    (loop $lay
      (br_if $laid (i32.ge_u (local.get $s) (i32.const 3)))
      (local.set $row (i32.add (global.get $TERM5) (i32.shl (i32.add (i32.const 4) (local.get $s)) (i32.const 6))))
      (local.set $slot (i32.add (i32.add (local.get $rec) (i32.const 176)) (i32.shl (local.get $s) (i32.const 5))))
      (local.set $wall
        (i32.and (i32.shr_u (local.get $on) (i32.add (i32.const 2) (local.get $s))) (i32.const 1)))
      (local.set $cont
        (i32.and (i32.shr_u (local.get $on) (i32.add (i32.const 4) (local.get $s))) (i32.const 1)))
      (if (i32.eqz (local.get $s)) (then (local.set $cont (i32.const 0))))
      (call $m_zero (local.get $row) (i32.const 64))
      (if (i32.or (local.get $wall) (local.get $cont))
        (then
          (i32.store offset=0 (local.get $row) (i32.const 5))  ;; kind
          (i32.store offset=4 (local.get $row) (i32.eq (local.get $s) (i32.const 2)))  ;; ta, 0, 0 and 1
          (i32.store offset=8 (local.get $row) (i32.ne (local.get $s) (i32.const 0)))  ;; tb, 0, 1 and 1
          (i32.store offset=12 (local.get $row) (i32.load offset=276 (local.get $rec)))  ;; flags, fseam
          ;; the wall: p0 = a E, 0.0 when it is left out; p1 = b / L in either case
          (if (local.get $wall)
            (then
              (f64.store offset=16 (local.get $row)
                (f64.mul (f64.load offset=0 (local.get $slot)) (local.get $E)))))  ;; p0
          (f64.store offset=24 (local.get $row) (f64.div (f64.load offset=8 (local.get $slot)) (local.get $L)))  ;; p1
          ;; the contact, which draws the two sites together: p2 = -(p E); p3 = c / L; 0.0 when it is left out
          (if (local.get $cont)
            (then
              (f64.store offset=32 (local.get $row)
                (f64.neg (f64.mul (f64.load offset=16 (local.get $slot)) (local.get $E))))  ;; p2
              (f64.store offset=40 (local.get $row)
                (f64.div (f64.load offset=24 (local.get $slot)) (local.get $L)))))  ;; p3
          ;; the switch, from rc - band to the cut: p4 = (rc - band) L; p5 = rc L
          (f64.store offset=48 (local.get $row)
            (f64.mul
              (f64.sub (f64.load offset=64 (local.get $rec)) (f64.load offset=72 (local.get $rec)))
              (local.get $L)))  ;; p4
          (f64.store offset=56 (local.get $row)
            (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))))  ;; p5
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $lay)))
  ;; 6. MOLTYPE5 row 0. One pass: site i weighs its count of words over the proton's three, by S3c's count of its
  ;; (Z, A), or the record's declared m_i at (0, 0)
  (local.set $i (i32.const 0))
  (block $weighed
    (loop $weigh
      (br_if $weighed (i32.ge_u (local.get $i) (i32.const 3)))
      (local.set $site (i32.add (local.get $rec) (i32.shl (local.get $i) (i32.const 3))))
      (local.set $z (i32.load offset=8 (local.get $site)))
      (local.set $a (i32.load offset=12 (local.get $site)))
      (local.set $mass
        (if (result f64) (i32.or (local.get $z) (local.get $a))
          (then (f64.convert_i32_s (call $c3_count (local.get $z) (local.get $a))))
          (else (f64.load offset=96 (local.get $site)))))
      (f64.store offset=32 (i32.add (global.get $MOLTYPE5) (i32.shl (local.get $i) (i32.const 3)))
        (local.get $mass))  ;; mass[i]
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $weigh)))
  ;; the total from +0.0 over sites 0, 1, 2; then the three lengths: d_oh = oh L twice and (2.0 d_oh) sinh
  (f64.store offset=64 (global.get $MOLTYPE5)
    (f64.add
      (f64.add
        (f64.add (f64.const 0.0) (f64.load offset=32 (global.get $MOLTYPE5)))
        (f64.load offset=40 (global.get $MOLTYPE5)))
      (f64.load offset=48 (global.get $MOLTYPE5))))  ;; mass_total
  (local.set $doh (f64.mul (f64.load offset=120 (local.get $rec)) (local.get $L)))
  (f64.store offset=80 (global.get $MOLTYPE5) (local.get $doh))  ;; constraint 0's d
  (f64.store offset=96 (global.get $MOLTYPE5) (local.get $doh))  ;; constraint 1's d
  (f64.store offset=112 (global.get $MOLTYPE5)
    (f64.mul (f64.mul (f64.const 2.0) (local.get $doh)) (f64.load offset=128 (local.get $rec))))  ;; constraint 2's d
  ;; 7. the text's four constants
  (global.set $m_MO (f64.load offset=32 (global.get $MOLTYPE5)))
  (global.set $m_MH (f64.load offset=40 (global.get $MOLTYPE5)))
  (global.set $m_OH (local.get $doh))
  (global.set $m_DT (f64.load offset=48 (local.get $rec)))
  ;; 8. which law stands
  (i32.store offset=0 (global.get $LW5) (local.get $k))  ;; llaw
  (i32.store offset=4 (global.get $LW5) (local.get $off))  ;; loff
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; LAW.md B7: the exponential

;; $l_exp(x) -> f64 (export "l_exp"): e to the x, S4's $a_exp line for line on S4's table (LAW.md B7; referee
;; `Mirror::l_exp`). The pass writes the same lines out without the two range tests (99_water5.wat, $m_forces).
;;   x: any double. Result: 0.0 at -708.0 and under; a trap over 709.0 and on a NaN. Reads EXP4.
;; Must not break: the lines' order, which is S4's and the referee's.
(func $l_exp (export "l_exp") (param $x f64) (result f64)
  (local $kd f64) (local $ki i64) (local $r f64) (local $pl f64) (local $row i32) (local $y f64)
  (if (f64.le (local.get $x) (f64.const -708.0)) (then (return (f64.const 0.0))))
  (if (f64.gt (local.get $x) (f64.const 709.0)) (then (unreachable)))
  ;; x = (ki / 128) ln 2 + r: kd the nearest whole number to x INV, r what is left in two steps
  (local.set $kd (f64.nearest (f64.mul (local.get $x) (f64.load offset=0 (global.get $EXP4)))))
  (local.set $ki (i64.trunc_f64_s (local.get $kd)))
  (local.set $r
    (f64.sub
      (f64.sub (local.get $x) (f64.mul (local.get $kd) (f64.load offset=8 (global.get $EXP4))))
      (f64.mul (local.get $kd) (f64.load offset=16 (global.get $EXP4)))))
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
  ;; row ki & 127: y = T + ((T pl) + Tlo); the result is y times 2 to the ki >> 7
  (local.set $row
    (i32.add (i32.add (global.get $EXP4) (i32.const 64))
      (i32.shl (i32.wrap_i64 (i64.and (local.get $ki) (i64.const 127))) (i32.const 4))))
  (local.set $y
    (f64.add (f64.load offset=0 (local.get $row))
      (f64.add (f64.mul (f64.load offset=0 (local.get $row)) (local.get $pl)) (f64.load offset=8 (local.get $row)))))
  (f64.mul (local.get $y)
    (f64.reinterpret_i64
      (i64.shl (i64.add (i64.shr_s (local.get $ki) (i64.const 7)) (i64.const 1023)) (i64.const 52)))))

;; ---------------------------------------------------------------------------------------------
;; LAW.md B8: two molecules

;; $l_dimer(k, sx, sy, sz, fnv) -> i32 (export "l_dimer"): LAY TWO MOLECULES. Start scene 8 on dimer k of the table,
;; its second molecule moved by (sx, sy, sz), and take one pass of the forces (LAW.md B8; referee
;; `Mirror::l_dimer`).
;;   k: the dimer. sx, sy, sz: the shift, angstrom, 16.0 or less in size on each axis. fnv: the FNV-1a 64 of the
;;   table's 9,424 bytes.
;; Result: 1; 0 when refused, by the first code that holds: 7 k is not under the table's count; 8 the table's hash is
;; not fnv; 9 the table's law is not the law laid; 10 S5's term rows or type row 0 are refused; 11 a shift is over
;; 16.0, or a NaN; 12 the box, 64.0, is under twice the reach of two molecules, 2.0 (p1 + (2.0 ext)).
;; Reads LNODE5, llaw, TERM5, MOLTYPE5. Writes S5's header and regions as k_column does; a refused call writes
;; lrefusals, lwhy and S5's init_refusals5 alone.
;; Must not break: every refusal is judged before the first store; the first molecule's site is c U with no shift
;; added, so that a -0.0 stays -0.0; the second's is (c U) + s; no SHAKE runs, so the lengths are the table's.
(func $l_dimer (export "l_dimer")
  (param $k i32) (param $sx f64) (param $sy f64) (param $sz f64) (param $fnv i64) (result i32)
  (local $code i32) (local $kept i32) (local $i i32) (local $m i32) (local $c i32) (local $p i32) (local $bath i32)
  (local $mol i32) (local $U f64)
  ;; the refusals: code holds the one that is judged, and 0 when none stands
  (block $judged
    (local.set $code (i32.const 7))
    (br_if $judged (i32.ge_u (local.get $k) (i32.load offset=0 (global.get $LNODE5))))  ;; count
    (local.set $code (i32.const 8))
    (br_if $judged (i64.ne (call $m_fnv (global.get $LNODE5) (i32.const 9424)) (local.get $fnv)))
    (local.set $code (i32.const 9))
    (br_if $judged
      (i32.ne (i32.load offset=4 (global.get $LNODE5)) (i32.load offset=0 (global.get $LW5))))  ;; law, llaw
    (local.set $code (i32.const 10))
    (br_if $judged (i32.or (call $m_tables_bad) (call $m_type_bad (global.get $MOLTYPE5))))
    (local.set $code (i32.const 11))
    (br_if $judged
      (i32.eqz
        (i32.and
          (i32.and
            (f64.le (f64.abs (local.get $sx)) (f64.const 16.0))
            (f64.le (f64.abs (local.get $sy)) (f64.const 16.0)))
          (f64.le (f64.abs (local.get $sz)) (f64.const 16.0)))))
    (local.set $code (i32.const 12))
    (br_if $judged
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
  ;; clear, as k_column: the header's block but init_refusals5, every region but the tables, ledger_count
  (local.set $kept (i32.load offset=812 (global.get $HEAD0)))  ;; init_refusals5
  (call $m_zero (i32.add (global.get $HEAD0) (i32.const 640)) (i32.const 328))
  (i32.store offset=812 (global.get $HEAD0) (local.get $kept))  ;; init_refusals5
  (call $m_zero_regions)
  (i32.store offset=60 (global.get $HEAD0) (i32.const 0))  ;; ledger_count
  ;; the scene, both molecules of type 0 after the clear
  (i32.store offset=644 (global.get $HEAD0) (i32.const 8))  ;; scene5
  (f64.store offset=648 (global.get $HEAD0) (f64.const 64.0))  ;; side5
  (f64.store offset=656 (global.get $HEAD0) (f64.const -32.0))  ;; floor5
  (f64.store offset=664 (global.get $HEAD0) (f64.const 32.0))  ;; ceil5
  (i32.store offset=640 (global.get $HEAD0) (i32.const 2))  ;; n5
  (f64.store offset=888 (global.get $HEAD0) (call $m_ext (i32.const 1)))  ;; ext5
  ;; the sites: c runs over the dimer's eighteen doubles and p over R5, 24 bytes a site; U is the table's unit
  (local.set $U (f64.load offset=8 (global.get $LNODE5)))
  (local.set $c (i32.add (i32.add (global.get $LNODE5) (i32.const 64)) (i32.mul (local.get $k) (i32.const 144))))
  (local.set $p (global.get $R5))
  ;; one pass: the first molecule's site i, c U on each axis
  (block $firstd
    (loop $first
      (br_if $firstd (i32.ge_u (local.get $i) (i32.const 3)))
      (f64.store offset=0 (local.get $p) (f64.mul (f64.load offset=0 (local.get $c)) (local.get $U)))
      (f64.store offset=8 (local.get $p) (f64.mul (f64.load offset=8 (local.get $c)) (local.get $U)))
      (f64.store offset=16 (local.get $p) (f64.mul (f64.load offset=16 (local.get $c)) (local.get $U)))
      (local.set $c (i32.add (local.get $c) (i32.const 24)))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $first)))
  ;; one pass: the second molecule's site i, (c U) + s on each axis
  (local.set $i (i32.const 0))
  (block $secondd
    (loop $second
      (br_if $secondd (i32.ge_u (local.get $i) (i32.const 3)))
      (f64.store offset=0 (local.get $p)
        (f64.add (f64.mul (f64.load offset=0 (local.get $c)) (local.get $U)) (local.get $sx)))
      (f64.store offset=8 (local.get $p)
        (f64.add (f64.mul (f64.load offset=8 (local.get $c)) (local.get $U)) (local.get $sy)))
      (f64.store offset=16 (local.get $p)
        (f64.add (f64.mul (f64.load offset=16 (local.get $c)) (local.get $U)) (local.get $sz)))
      (local.set $c (i32.add (local.get $c) (i32.const 24)))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $second)))
  ;; what the law says of the two: the forces and the energy, with no frame, for framed5 is 0 after the clear
  (drop (call $m_forces))
  ;; the bath on at the BATH row's values, T0 = p0 and tau = p1
  (local.set $bath (call $m_term (i32.const 4)))
  (i32.store offset=728 (global.get $HEAD0) (i32.const 1))  ;; bath_on5
  (f64.store offset=736 (global.get $HEAD0) (f64.load offset=16 (local.get $bath)))  ;; bath_t0
  (f64.store offset=744 (global.get $HEAD0) (f64.load offset=24 (local.get $bath)))  ;; bath_tau
  ;; the ledger's opening: elf5 = epot5 + (0.5 (kb5 + ekin5)), with kb5 = ekin5 and l0_5 = elf5; the momentum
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
  ;; one pass: molecule m in no cell and in no element
  (block $loose
    (loop $loosen
      (br_if $loose (i32.ge_u (local.get $m) (i32.const 2)))
      (local.set $mol (call $m_mol (local.get $m)))
      (i32.store offset=16 (local.get $mol) (i32.const -1))  ;; cell
      (i32.store offset=8 (local.get $mol) (i32.const -1))  ;; grp
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $loosen)))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; LAW.md B9: the readings. Each changes nothing.

;; $l_now() -> i32 (export "l_now"): llaw, the record laid last, 0 at the boot (LAW.md B9; referee `Mirror::l_now`).
(func $l_now (export "l_now") (result i32) (i32.load offset=0 (global.get $LW5)))  ;; llaw

;; $l_off() -> i32 (export "l_off"): loff, the columns that call left out (LAW.md B9; referee `Mirror::l_off`).
(func $l_off (export "l_off") (result i32) (i32.load offset=4 (global.get $LW5)))  ;; loff

;; $l_refusals() -> i32 (export "l_refusals"): lrefusals, the refused calls of l_law and l_dimer since the module's
;; boot (LAW.md B9; referee `Mirror::l_refusals`).
(func $l_refusals (export "l_refusals") (result i32) (i32.load offset=8 (global.get $LW5)))  ;; lrefusals

;; $l_why() -> i32 (export "l_why"): lwhy, the code of the last refused call, 0 before any; a taken call leaves it
;; (LAW.md B9; referee `Mirror::l_why`).
(func $l_why (export "l_why") (result i32) (i32.load offset=12 (global.get $LW5)))  ;; lwhy

;; $l_digest() -> i64 (export "l_digest"): the law that stands, as one FNV-1a 64 over, in this order, llaw and
;; loff, the 32 bytes of CONST5 that a law writes, SPECIES5's rows 0 and 1, TERM5 whole (512 bytes), MOLTYPE5's row 0
;; (168 bytes), and m_MO, m_MH, m_OH and m_DT, each its eight bytes, the low byte first (LAW.md B9; referee
;; `Mirror::l_digest`).
;; Must not break: that order; lrefusals and lwhy are left out, so that a refused call moves no digest.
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
