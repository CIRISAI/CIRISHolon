;; =====================================================================================================
;; 95_nucleus3.wat -- tier S3, the nucleus on a DECLARED table.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A nucleus is the small heavy middle of an atom. This tier keeps a table of ten real nuclei,
;;   hydrogen to neon, with the numbers people measured: how many protons, how many particles in all,
;;   the spin, the mass and the size. You ask for one, and the kernel finds it in the table, works out
;;   how much energy holds it together, writes that in the ledger and draws it as one ball. It never
;;   makes a nucleus the table does not hold, and it never draws the inside of one.
;;
;; WHY IT EXISTS.
;;   It is the first rung the kernel carries on a DECLARED table: a measured table drawn while its
;;   derivation is owed (KERNEL_PHILOLOGY.md section B). It builds the mechanism every later declared
;;   table uses: a table segment with a pinned hash, a DECLARED bit on every mark drawn from it, and two
;;   refusals, one for a nucleus not in the table and one for a frame that asks for the inside (this
;;   rung has no fine law until the hadron and nucleus tables are swapped for derived ones). The stake
;;   is engine/SCAFFOLD.md section 13. The S3 gates N1 to N7 (gate3n.mjs) read it. S4 (97_atom4.wat)
;;   hangs each atom on a row of this table.
;;
;;   DECLARED here: every row of the table at $NUC3 (Z, A, spin, atomic mass, charge radius, from
;;   holon_chem::elements) and the two constants beside it (the neutron mass and the atomic mass
;;   constant, CODATA 2018). COMPUTED here: the binding energy of the carried nucleus from those rows,
;;   its share per nucleon, the refusals, the ledger row and the one mark.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "From far away, you
;;   only need a few facts about each one. Those few facts are what a read keeps." The nucleus is the
;;   innermost band of that rung's micro scenes; the live scene is drawn by the Rust crate
;;   holon-draw-ladder (scenes/micro/nucleus.rs), not by this fragment. Straight line step 7 (a thing
;;   is a pattern that closes; the nucleus is carried whole and never opened). The rung sits above the
;;   tower: its numbers are declared, and their derivation is the nucleus path's (mesons, the GF2
;;   carrier, NUC, NUCSHELL-1, each a table swap certified against these ten rows; S3_RESULTS.md).
;;
;; LEAN.
;;   none found.
;;
;; SPEC.    engine/kernel/SPEC_S3.md sections 1 (the table), 2 (state and memory), 3 (the fragment,
;;          its exports and the marks); SPEC.md section 6 (the ledger row) and 7 (the mark record).
;; REFEREE. engine/crates/holon-kernel-ref/src/nucleus3.rs, `Kernel3n`: `init`, `assemble`,
;;          `set_view`, `frame`, `write_marks`, `z`, `a`, `spin2`, `mass`, `radius`, `binding`,
;;          `binding_per_nucleon`, `refusals`, `t`, `marks_digest`; the table is `table_bytes()` from
;;          `rows()`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $NUC3    0x1E20000, 384 bytes = 64 + 10 rows x 32, written by the generated fragment
;;            96_table3n.wat and only read here: count i32 @0 (10); m_n f64 @8 (the neutron mass,
;;            1.00866491595 u); u_mev f64 @16 (the atomic mass constant, 931.49410242 MeV); bytes 4 to 8
;;            and 24 to 64 zero. Row k at 64 + 32 k: Z i32 @0, A i32 @4, spin_2 i32 @8 (twice the
;;            spin), flags i32 @12 (bit 0 declared, set on every row), mass_u f64 @16 (the ATOMIC mass
;;            of the isotope, in u), radius_fm f64 @24 (the charge radius, in fm). Rows in NUCLEI's
;;            order, Z = 1 to 10; row 0 is hydrogen-1, whose mass_u is M_H below.
;;   $MARKS3N 0x1E20400, 2 x 52 bytes: the mark records (SPEC.md section 7); this tier writes one.
;;   Header (base 0, SPEC_S3 section 2): row3 @256 i32 (the carried nucleus's row, or -1),
;;   refusals3 @260 i32, mark_count3n @264 i32, cpp3n @272 f64 (fm per device pixel), t3n @280 i64,
;;   binding3 @288 f64 (MeV, of the carried nucleus).
;;   Read but owned by S0: header ledger_count @60 i32 and the shared ledger $LEDGER (20_acuity.wat,
;;   SPEC.md section 6), 256 rows x 32 bytes: t i64 @0, tier i32 @8, dir i32 @12, quantity f64 @16,
;;   price f64 @24.
;;
;; CALLS.     nothing outside this fragment. Reads globals $NUC3 $MARKS3N $LEDGER (00_memory).
;; CALLED BY. no other fragment. 97_atom4.wat reads the table at $NUC3 directly in `a_init`.
;; EXPORTS.   n_init, n_assemble, n_set_view, n_frame, n_z, n_a, n_spin2, n_mass, n_radius, n_binding,
;;            n_binding_per_nucleon, n_refusals, n_t, n_marks_digest.
;; CERTIFIED. engine/kernel/S3_RESULTS.md (N1 to N7 PASS, plants 8 of 8); pins3n.json and
;;            pins3n.sha256; gate3n.mjs (scripts all3n and fence3n of SPEC_S3 section 5); plants3n.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gates compare bits. The binding is one expression in SPEC_S3's grouping:
;;   (((f64(Z) * M_H) + (f64(A - Z) * m_n)) - mass_u) * u_mev, left operand first; A - Z is an i32
;;   subtraction before the conversion. A refused assemble changes nothing but refusals3. Marks are
;;   written by $n_marks only, which n_frame calls. The ledger row is written field by field, its
;;   count stored last. The marks digest is FNV-1a over the bytes in address order.
;;
;; CONSTANTS.
;;   4.0     the inside test: a frame asks for the inside of a nucleus when its radius spans at least
;;           four pixels, 4 cpp3n <= radius_fm (SCAFFOLD.md section 13, amendment before the freeze:
;;           one fixed fm per pixel would be one pixel of hydrogen).
;;   0.5     spin_2 to spin: spin = spin_2 x 0.5, exact.
;;   1.0     cpp3n at n_init: one fm per device pixel.
;;   256     ledger rows; a post at 256 rows writes nothing (S1 and S2 do the same).
;;   52      bytes of one mark record (SPEC.md section 7).
;;   7       the mark's kind byte, 7 = Sphere; and the mark's flags byte, 7 = bit 0 pin, bit 1 coarse,
;;           bit 2 DECLARED (the first use of bit 2).
;;   255     each rgba byte: opaque white.
;;   3, 1    the ledger row's tier (3) and dir (1).
;;   0xcbf29ce484222325, 0x100000001b3   the FNV-1a 64 offset basis and prime.
;; =====================================================================================================

;; $n_rowp(k) -> i32: the byte address of table row k (SPEC_S3 section 1): $NUC3 + 64 + 32 k.
;;   k: row index, 0 to count - 1; the shift by 5 is the multiply by 32, the row's size.
;; Result: an address in $NUC3. Reads nothing. Writes nothing.
(func $n_rowp (param $k i32) (result i32)
  (i32.add (global.get $NUC3)
    (i32.add (i32.const 64) (i32.shl (local.get $k) (i32.const 5)))))

;; n_init() (export): start the tier empty (SPEC_S3 section 3; referee `Kernel3n::init`): no nucleus
;; carried (row3 = -1), refusals3 0, no marks, cpp3n 1.0 fm a pixel, t3n 0, binding3 0.0, and the
;; shared ledger emptied (ledger_count 0).
;; Writes the header fields named on each line. Reads nothing.
(func (export "n_init")
  (i32.store offset=256 (i32.const 0) (i32.const -1))  ;; row3
  (i32.store offset=260 (i32.const 0) (i32.const 0))  ;; refusals3
  (i32.store offset=264 (i32.const 0) (i32.const 0))  ;; mark_count3n
  (f64.store offset=272 (i32.const 0) (f64.const 1.0))  ;; cpp3n
  (i64.store offset=280 (i32.const 0) (i64.const 0))  ;; t3n
  (f64.store offset=288 (i32.const 0) (f64.const 0.0))  ;; binding3
  (i32.store offset=60 (i32.const 0) (i32.const 0)))  ;; ledger_count (S0's)

;; $n_post(q): write one ledger row for this tier (SPEC_S3 section 3, SPEC.md section 6; the referee
;; pushes an LRow in `Kernel3n::assemble`): t = t3n, tier 3, dir 1, quantity q, price = cpp3n.
;;   q: the quantity, here the binding energy in MeV.
;; Reads header ledger_count @60, t3n @280, cpp3n @272. Writes one row of $LEDGER, then ledger_count.
;; Must not break: at 256 rows it returns and writes nothing; the count is stored last.
(func $n_post (param $q f64)
  (local $c i32) (local $row i32)
  ;; c: the row to write; the row's address is $LEDGER + 32 c (shift by 5)
  (local.set $c (i32.load offset=60 (i32.const 0)))
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load offset=280 (i32.const 0)))  ;; t = t3n
  (i32.store offset=8 (local.get $row) (i32.const 3))  ;; tier 3
  (i32.store offset=12 (local.get $row) (i32.const 1))  ;; dir 1
  (f64.store offset=16 (local.get $row) (local.get $q))  ;; quantity
  (f64.store offset=24 (local.get $row) (f64.load offset=272 (i32.const 0)))  ;; price = cpp3n
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))  ;; ledger_count

;; n_assemble(z, a) -> i32 (export): make the nucleus with z protons and a particles in all, if the
;; table declares it (SPEC_S3 section 3; referee `Kernel3n::assemble`).
;;   z: Z, the proton count. a: A, the mass number (protons plus neutrons).
;; Result: 1 if found (the nucleus is carried and its binding posted), 0 if refused.
;; Found: row3 <- k; binding3 <- the binding energy in MeV, the mass the parts have apart minus the
;; mass they have together, times the energy of one u:
;;   binding = (((f64(Z) * M_H) + (f64(A - Z) * m_n)) - mass_u) * u_mev.
;; M_H is row 0's mass_u (hydrogen-1's atomic mass), so the Z electrons ride in both masses and cancel.
;; Hydrogen-1 gives +0.0 exactly; carbon-12 gives 92.1617 MeV (SCAFFOLD.md section 13 by hand).
;; Not found: refusals3 + 1 and nothing else changes; the carried nucleus and its marks stay.
;; Reads $NUC3 (count, m_n, u_mev, rows). Writes row3, binding3, one ledger row; or refusals3.
;; Must not break: the grouping above, left operand first; the first row that matches both Z and A
;; wins, rows scanned from 0 upward; marks are not rewritten here.
(func (export "n_assemble") (param $z i32) (param $a i32) (result i32)
  (local $k i32) (local $n i32) (local $p i32) (local $b f64)
  (local.set $n (i32.load (global.get $NUC3)))
  ;; scan rows k = 0, 1, ... until k = count (k starts at 0: locals start at zero)
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $k) (local.get $n)))
      (local.set $p (call $n_rowp (local.get $k)))
      ;; the row matches only if both Z and A match
      (if (i32.and
            (i32.eq (i32.load (local.get $p)) (local.get $z))
            (i32.eq (i32.load offset=4 (local.get $p)) (local.get $a)))
        (then
          ;; THE BINDING, in SPEC_S3's grouping. Z is the i32 at the row's offset 0, A at offset 4;
          ;; the neutron count is A - Z, taken in i32 before the conversion to f64.
          (local.set $b
            (f64.mul
              (f64.sub
                (f64.add
                  (f64.mul (f64.convert_i32_s (i32.load (local.get $p)))
                           (f64.load offset=16 (call $n_rowp (i32.const 0))))
                  (f64.mul (f64.convert_i32_s (i32.sub (i32.load offset=4 (local.get $p))
                                                       (i32.load (local.get $p))))
                           (f64.load offset=8 (global.get $NUC3))))
                (f64.load offset=16 (local.get $p)))
              (f64.load offset=16 (global.get $NUC3))))
          (i32.store offset=256 (i32.const 0) (local.get $k))  ;; row3
          (f64.store offset=288 (i32.const 0) (local.get $b))  ;; binding3
          (call $n_post (local.get $b))
          (return (i32.const 1))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  ;; no row matched: one more refusal, nothing else changes (the table does not declare it)
  (i32.store offset=260 (i32.const 0) (i32.add (i32.load offset=260 (i32.const 0)) (i32.const 1)))  ;; refusals3
  (i32.const 0))

;; n_set_view(cpp) (export): set the view's scale (SPEC_S3 section 3; referee `Kernel3n::set_view`).
;;   cpp: fm per device pixel. Writes cpp3n @272. Reads nothing.
(func (export "n_set_view") (param $cpp f64)
  (f64.store offset=272 (i32.const 0) (local.get $cpp)))

;; $n_marks: rewrite the marks (SPEC_S3 section 3, "Marks"; referee `Kernel3n::write_marks`): none
;; when no nucleus is carried, else ONE record, the nucleus as one DECLARED sphere.
;; The record (SPEC.md section 7, 52 bytes): kind 7 (Sphere); pos (0, 0, 0); size (r, r, r) with
;; r = f32(radius_fm); aux (f32(mass_u), f32(f64(Z)), f32(f64(spin_2) x 0.5)); rgba (255, 255, 255,
;; 255); angle, detail, variant 0; tag 1; flags 7 (pin, coarse, DECLARED).
;; Reads row3 and the carried row. Writes $MARKS3N record 0 and mark_count3n @264.
;; Must not break: the record is zeroed whole first, then its fields written; mark_count3n is stored
;; last; every f64 becomes f32 by f32.demote_f64 (round to nearest).
(func $n_marks
  (local $p i32) (local $r i32)
  (i32.store offset=264 (i32.const 0) (i32.const 0))  ;; mark_count3n
  (local.set $r (i32.load offset=256 (i32.const 0)))
  (if (i32.lt_s (local.get $r) (i32.const 0)) (then (return)))
  (local.set $r (call $n_rowp (local.get $r)))
  ;; zero the record's 52 bytes: six 8-byte stores and one 4-byte store at 48
  (local.set $p (global.get $MARKS3N))
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  ;; size (r, r, r) @12, @16, @20: the radius in fm
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (f64.load offset=24 (local.get $r))))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (f64.load offset=24 (local.get $r))))
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (f64.load offset=24 (local.get $r))))
  ;; aux @24, @28, @32: the atomic mass in u, Z, the spin
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (f64.load offset=16 (local.get $r))))
  (f32.store offset=28 (local.get $p)
    (f32.demote_f64 (f64.convert_i32_s (i32.load (local.get $r)))))
  (f32.store offset=32 (local.get $p)
    (f32.demote_f64 (f64.mul (f64.convert_i32_s (i32.load offset=8 (local.get $r))) (f64.const 0.5))))
  ;; rgba @40 to @43: opaque white
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (i32.const 255))
  (i32.store offset=44 (local.get $p) (i32.const 1))  ;; tag 1
  (i32.store8 offset=48 (local.get $p) (i32.const 7))  ;; kind 7, Sphere
  (i32.store8 offset=50 (local.get $p) (i32.const 7))  ;; flags 7: pin, coarse, DECLARED
  (i32.store offset=264 (i32.const 0) (i32.const 1)))  ;; mark_count3n

;; n_frame(n) -> i32 (export): one frame of the view (SPEC_S3 section 3; referee `Kernel3n::frame`).
;;   n: frames to count, added to t3n.
;; Result: mark_count3n after the marks are rewritten.
;; With a nucleus carried, the frame asks for its inside when 4 cpp3n <= radius_fm (the radius spans
;; four pixels or more). The rung has no fine law, so that request is refused (refusals3 + 1) and the
;; nucleus stays coarse. With no nucleus nothing is refused. Then t3n <- t3n + n, and $n_marks.
;; Reads row3, cpp3n, the carried row's radius. Writes refusals3, t3n, the marks.
;; Must not break: the refusal precedes the frame count; the marks are written last.
(func (export "n_frame") (param $n i32) (result i32)
  (local $r i32)
  (local.set $r (i32.load offset=256 (i32.const 0)))
  (if (i32.ge_s (local.get $r) (i32.const 0))
    (then
      (if (f64.le (f64.mul (f64.const 4.0) (f64.load offset=272 (i32.const 0)))
                  (f64.load offset=24 (call $n_rowp (local.get $r))))
        (then
          (i32.store offset=260 (i32.const 0)
            (i32.add (i32.load offset=260 (i32.const 0)) (i32.const 1)))))))
  (i64.store offset=280 (i32.const 0)
    (i64.add (i64.load offset=280 (i32.const 0)) (i64.extend_i32_s (local.get $n))))
  (call $n_marks)
  (i32.load offset=264 (i32.const 0)))

;; n_z() -> i32 (export): the carried nucleus's Z, or -1 with none (referee `Kernel3n::z`).
;; The getters below share one shape: row3 < 0 gives the sentinel (-1 for i32, 0.0 for f64), else the
;; field of the carried row. Reads row3 and the row. Writes nothing.
(func (export "n_z") (result i32)
  (if (result i32) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (i32.const -1))
    (else (i32.load (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

;; n_a() -> i32 (export): the carried nucleus's A, or -1 (referee `Kernel3n::a`).
(func (export "n_a") (result i32)
  (if (result i32) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (i32.const -1))
    (else (i32.load offset=4 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

;; n_spin2() -> i32 (export): twice the carried nucleus's spin, or -1 (referee `Kernel3n::spin2`).
(func (export "n_spin2") (result i32)
  (if (result i32) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (i32.const -1))
    (else (i32.load offset=8 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

;; n_mass() -> f64 (export): the carried nucleus's atomic mass in u, DECLARED, or 0.0
;; (referee `Kernel3n::mass`).
(func (export "n_mass") (result f64)
  (if (result f64) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (f64.const 0.0))
    (else (f64.load offset=16 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

;; n_radius() -> f64 (export): the carried nucleus's charge radius in fm, DECLARED, or 0.0
;; (referee `Kernel3n::radius`).
(func (export "n_radius") (result f64)
  (if (result f64) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (f64.const 0.0))
    (else (f64.load offset=24 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

;; n_binding() -> f64 (export): binding3, the carried nucleus's binding energy in MeV, computed by
;; n_assemble, or 0.0 (referee `Kernel3n::binding`).
(func (export "n_binding") (result f64)
  (if (result f64) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (f64.const 0.0))
    (else (f64.load offset=288 (i32.const 0)))))

;; n_binding_per_nucleon() -> f64 (export): binding3 / f64(A) in MeV, or 0.0 with no division when no
;; nucleus is carried (referee `Kernel3n::binding_per_nucleon`). 5.606 (lithium-7) to 8.032 (neon-20);
;; hydrogen exactly zero (S3_RESULTS.md).
(func (export "n_binding_per_nucleon") (result f64)
  (if (result f64) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (f64.const 0.0))
    (else
      (f64.div (f64.load offset=288 (i32.const 0))
        (f64.convert_i32_s
          (i32.load offset=4 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))))

;; n_refusals() -> i32 (export): refusals3, both kinds counted together (referee `Kernel3n::refusals`).
(func (export "n_refusals") (result i32)
  (i32.load offset=260 (i32.const 0)))

;; n_t() -> i64 (export): t3n, the frames counted (referee `Kernel3n::t`).
(func (export "n_t") (result i64)
  (i64.load offset=280 (i32.const 0)))

;; n_marks_digest() -> i64 (export): FNV-1a 64 over $MARKS3N bytes [0, mark_count3n x 52), in address
;; order (SPEC_S3 section 3; referee `Kernel3n::marks_digest`, `fnv_bytes`). Its fold per byte:
;; h <- (h xor byte) x 0x100000001b3, wrapping, from the offset basis 0xcbf29ce484222325.
;; Reads mark_count3n and $MARKS3N. Writes nothing.
(func (export "n_marks_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $MARKS3N))
  (local.set $end
    (i32.add (global.get $MARKS3N) (i32.mul (i32.load offset=264 (i32.const 0)) (i32.const 52))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))
