;; =====================================================================================================
;; 99_water5.wat -- tier S5a, the molecule and the fluid element: rigid TIP3P water in a slab.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A slab of 144 water molecules floats in a box. Each molecule is one oxygen and two hydrogens held
;;   at fixed distances, a stiff toy of three balls. The box wraps around sideways, like a video game
;;   screen, and has a soft wall above and below that pushes back a molecule that leaves. Each step,
;;   every pair of molecules closer than 7.9144 angstrom pulls or pushes by the charges on their balls
;;   and, oxygen on oxygen, by a short push apart; then the balls move a little and are put back onto
;;   the molecule's shape. A bath can hold the temperature near 300 K. A window looks at part of the
;;   box. Molecules that stay together in one cell of a 3 x 3 x 4 grid for three frames become a fluid
;;   element; outside the window an element moves as one object, its inside motion is put in a bank,
;;   and every hand-over is written in the ledger.
;;
;; WHY IT EXISTS.
;;   It carries the engine's rigid water (holon-render/src/tip3p.rs, `WaterMd`) inside the kernel, in
;;   `WaterMd`'s own order, and reprints its record, data/water_slab.txt, from the seeded lattice
;;   (gate M3). It is the first rung whose handed-up thing is a fluid element and never a lone
;;   molecule: a lone molecule in the liquid moves 3.7 angstrom a picosecond, and two coarse ones that
;;   do not feel each other overlap within 24 steps (SPEC_S5 section 5). The stake is
;;   engine/SCAFFOLD.md section 15; the gates M0 to M11 read it.
;;   DECLARED here: the charges and the four term rows (SPECIES5, TERM5; TIP3P, Jorgensen et al. 1983),
;;   the cell partition, GMIN5 = 2, DWELL5 = 3, FSUB5 = 8; every mark carries the DECLARED bit (TIP3P
;;   is a fitted model). COMPUTED here: the motion, the constraints, the energies, the elements, the
;;   coarsen and refine, the ledger and the marks. The host's sine, cosine and powers enter only as
;;   CONST5's four DECLARED values; the kernel has no imports.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "We can follow the
;;   drop without following every atom." The fluid element is that: outside the window a cell's
;;   molecules keep their centre's motion and their relative motion is banked, to return whole at the
;;   refine. The rung's live scene is drawn by holon-draw-ladder (scenes/micro/water.rs), whose sizes,
;;   colours and eight steps a frame the marks and the frame take. Straight line step 7 (things last:
;;   an element is formed only after its molecules hold one cell for three boundaries).
;;
;; LEAN.
;;   none found that this fragment computes. The coarsen and refine make a tier boundary of the kind
;;   lean/CIRISHolon/Tiers.lean `closed_comp` stacks (a composite view closed at each boundary is
;;   closed); here gate M6 reads that boundary by counts on the fence.
;;
;; SPEC.    engine/kernel/SPEC_S5.md sections 1 (the generated segments), 1B (the tables), 2 (memory),
;;          3 (the law), 4 (init), 5 (the frame and the layer), 6 (exports), 7 (marks), Amendment 1,
;;          Amendment 2 items 1 and 2; SPEC.md sections 6 (the ledger row) and 7 (the mark record).
;; REFEREE. engine/crates/holon-kernel-ref/src/water5.rs, `Mirror`, written from the same contract
;;          blind to this fragment; `Mirror` equals holon-render's `WaterMd` by bits (gate M0). The
;;          record's line is cited per function below. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; pages 486 to 488; layout SPEC_S5 sections 1, 2).
;;   $CONST5   0x1E60000, generated (9a_table5.wat), read only: sinh f64 @0, cosh @8 (the half angle
;;             of H-O-H), x6 @16, x12 @24, fnv0 i64 @32, fnv1 @40.
;;   $SPECIES5 CONST5 + 64, 8 rows x 16: charge f64 @0, flags i32 @8 (bit 0 DECLARED). Row 0 O, 1 H.
;;   $TERM5    CONST5 + 192, 8 rows x 64: kind i32 @0, ta @4, tb @8 (species, -1 any), flags @12,
;;             p0 to p5 f64 @16 to @56. Kinds 1 COULOMB_SF (COULOMB, RC), 2 LJ_SF (sigma, epsilon,
;;             RC, x6, x12), 3 WALL (K_WALL), 4 BATH (T0, tau).
;;   $SCENE0   0x1E61000 and $SCENE1 0x1E66000, generated, read only, 17,312 bytes each: side, floor,
;;             ceil f64 @0, @8, @16; n i32 @24; row m at 32 + 120 m: nine site coordinates (O, H, H;
;;             x, y, z), cv (3), om (3), all double; 17,312 = 32 + 144 x 120.
;;   $R5 0x1E70000, $V5 0x1E73000, $F5 0x1E76000, $RELV5 0x1E79000 (the bank), $VB5 0x1E7F000
;;             (velocity at the step's start): 432 sites x 24, x, y, z as doubles. Molecule m owns sites
;;             3m (O), 3m + 1, 3m + 2 (H). Units: angstrom, angstrom per picosecond, kJ/mol per angstrom.
;;   $MOL5     0x1E7C000, 144 x 32: coarse i32 @0, cprev @4, grp @8 (cell id of its element, -1 none),
;;             ins @12, cell @16 (-1 before the first close), dwell @20, afine @24 (S5b's), done @28.
;;   $ELEM5    0x1E7E000, 36 x 32: alive i32 @0, count i32 @4. Element c is cell c's.
;;   $CAND5    0x1E82000, 144 x 48, and $ORDER5 0x1E84000, 144 x 4: S5b's allocator; zero here.
;;   $ROW5     0x1E85000, 15 f64: m_rigid's row (nine site coordinates, cv, omega).
;;   $DEG5     0x1E86000, 144 x 4 i32: pair terms added to each molecule's force in the current pass.
;;   $MARKS5   0x1E87000, 640 x 52: the mark records (SPEC.md section 7); at most 576 are written.
;;   $SCR5     0x1E8F800, 144 bytes: fi (three sites x 24) @0 and fj @72, one pair's forces.
;;   Header (base $HEAD0, as in 00_memory.wat): n5 @640 i32 (0 no scene), scene5 @644 i32, side5 @648
;;   f64, floor5 @656, ceil5 @664, steps5 @672 i64, closes5 @680 i64, framed5 @688 i32, mode5 @692 i32,
;;   fcx fcy fcz fhalf @696 to @720 f64, bath_on5 @728 i32, bath_t0 @736, bath_tau @744, epot5 @752,
;;   ekin5 @760, work5 @768, l0_5 @776, fine5 @784 i64, skip5 @792 i64, trans5 @800 i64, refusals5 @808
;;   i32, init_refusals5 @812, across5 @816, live5 @820, mark_count5 @824, maxdeg5 @828, kb5 @832 f64,
;;   elf5 @840, etest5 @848, p0x p0y p0z @856 to @872, mom_peak5 @880, @888 to @895 reserved, asum5
;;   @896, bsum5 @904, wander5 @912, ekmean5 @920. The header block is 640 to 928, 288 bytes.
;;   Read but owned by others: S0's ledger_count @60 and the shared ledger $LEDGER (SPEC.md section 6),
;;   256 rows x 32 bytes: t i64 @0, tier i32 @8, dir i32 @12, quantity f64 @16, price f64 @24.
;;
;; CALLS.     nothing outside this fragment. Reads globals $HEAD0 $LEDGER and the S5 bases.
;; CALLED BY. nothing: S5a is its own module, kernel_s5.wasm (SPEC_S5 Amendment 2 item 1).
;; EXPORTS.   m_boot, m_init, m_set_frame, m_set_bath, m_run, m_frame, m_swap_top, m_advance, m_rigid,
;;            m_temp, m_e_kin, m_e_pot, m_energy, m_e_test, m_work, m_wander, m_mom_peak, m_mom_bound,
;;            m_side, m_fhalf, m_n, m_live, m_refusals, m_init_refusals, m_across, m_maxdeg, m_steps,
;;            m_fine, m_skip, m_transitions, m_closes, m_cell, m_grp, m_coarse, m_state_digest,
;;            m_marks_digest.
;; CERTIFIED. owed: gate5.mjs and gate5_m9.sh (gates M0 to M11 of SCAFFOLD.md section 15.4), pins5.json
;;            and pins5.sha256 written by examples/pin5.rs; plants5.mjs after the research lead's
;;            ruling (SPEC_S5 Amendment 2 item 7).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gates compare bits. Every formula runs in SPEC_S5's grouping: a b is one multiply, a + b one
;;   add, left to right unless bracketed; one SPEC operation is one nesting level; no reciprocal is
;;   hoisted and no square is a power. Every sum runs in index order from +0.0 (sites 0 to 3n - 1;
;;   pairs i outer, j inner; site pairs a outer, b inner; members ascending, then sites ascending),
;;   except the wall's centre of mass, which starts from its first product as the record's sum does.
;;   The minimum image rounds half away from zero ($m_round, Rust's round), never by nearest. SHAKE
;;   runs at most 200 sweeps, each from worst = 0.0, the three constraints in order, the tolerance
;;   read after the third. Pairs are tested by their oxygens at R_MOL = RC + 2.0 OH. An Out pair is
;;   evaluated and accumulates nothing; a Skip pair is not evaluated. The step runs the refresh, VB5,
;;   kb5, the kick, the drift with SHAKE, steps5 + 1, the forces, the energies, the bath, the
;;   momentum, in that order, so the force pass's ledger row carries the incremented steps5. A count
;;   that indexes records is stored last. The WebAssembly maximum propagates NaN where Rust's does not, so a NaN
;;   on carried state is a gate failure.
;;
;; CONSTANTS.
;;   Water's own (tip3p.rs:20-47), named globals below:
;;     0x1.fffb15b573eabp+3 = 15.9994, MASS[0], the oxygen, amu.
;;     0x1.020c49ba5e354p+0 = 1.008, MASS[1] = MASS[2], a hydrogen, amu.
;;     0x1.ea161e4f765fep-1 = 0.9572, OH, the O-H distance, angstrom.
;;     0x1.1072c479b44f6p-7 = 0.0083144626, K_B, kJ/mol per kelvin.
;;     100.0  ACCEL: kJ/mol per angstrom per amu in angstrom per picosecond squared.
;;     0x1.47ae147ae147bp-9 = 0.0025, DT, the step, picoseconds (2.5 fs).
;;   0x1.19799812dea11p-40 = 1e-12, SHAKE's tolerance on the relative constraint error; 200, its sweeps.
;;   2.0, 0.5, 4.0, 24.0, 1.0, 6.0  the record's own numbers in the formulas (R_MOL's 2 OH, the half of
;;           the kinetic energy, the Lennard-Jones 4 and 24, the shifted-force reciprocals, six degrees
;;           of freedom a rigid molecule).
;;   Scene 2, the fence: oxygens at x = 0x1.ccccccccccccdp+2 = 7.2 and 0x1.7333333333333p+3 = 11.6,
;;           y = 9.0, z = 0.0. Scene 3, the walls: (3.0, 3.0, 0x1.8cccccccccccdp+3 = 12.4) and
;;           (12.0, 12.0, -0x1.6666666666666p+3 = -11.2). Angstrom.
;;   3.0, 3, 4, 36, 255  the cell partition: edge E = L / 3.0, cells 3 x 3 x 4 = 36, dwell's ceiling.
;;   2, 3, 8  GMIN5 (members), DWELL5 (closes), FSUB5 (steps a frame, water.rs MAX_STEPS).
;;   0.5, 0x1.333334p-2 = 0.30000001192092896  the oxygen's and a hydrogen's mark radius, f32 0.5 and
;;           the f32 nearest 0.3 (water.rs:16-17).
;;   0xFF323ACC, 0xFFE8ECEC, 0xFFFFFFFF  rgba bytes (204, 58, 50, 255), (236, 236, 232, 255) and opaque
;;           white, little-endian (water.rs:30-31).
;;   7, 4, 1  a mark's kind byte (Sphere), the DECLARED flag bit 2, the composite's pin bit 0.
;;   0x1p-52 = 2.220446049250313e-16, the f64 epsilon (m_mom_bound).
;;   1, 2, 3, 4, 5  ledger dirs: 1 coarsen, 2 refine, 3 the force pass's In and Out pairs, 4 both kinds
;;           of transition in one refresh; tier 5. 256 ledger rows.
;;   0xcbf29ce484222325, 0x100000001b3  the FNV-1a 64 offset basis and prime.
;;   432, 144, 36, 640 entries; 24, 32, 48, 4, 52 bytes an entry; region byte counts at their use.
;; =====================================================================================================

;; Six immutable globals: water's constants, each read in more than one function (their decimals and
;; sources are in CONSTANTS above).
(global $m_MO f64 (f64.const 0x1.fffb15b573eabp+3))
(global $m_MH f64 (f64.const 0x1.020c49ba5e354p+0))
(global $m_OH f64 (f64.const 0x1.ea161e4f765fep-1))
(global $m_KB f64 (f64.const 0x1.1072c479b44f6p-7))
(global $m_ACCEL f64 (f64.const 100.0))
(global $m_DT f64 (f64.const 0x1.47ae147ae147bp-9))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $m_zero(p, n): zero n bytes from byte address p, eight at a time (n a multiple of 8). No result.
;;   p: the start, used as the moving pointer. n: bytes. Writes [p, p + n). Reads nothing.
(func $m_zero (param $p i32) (param $n i32)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (local.get $n)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
      (i64.store (local.get $p) (i64.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $l))))

;; $m_copy(dst, src, n): copy n bytes from src to dst, eight at a time as i64, so every bit moves
;; (n a multiple of 8; the ranges do not overlap). No result. Writes [dst, dst + n).
(func $m_copy (param $dst i32) (param $src i32) (param $n i32)
  (local $e i32)
  (local.set $e (i32.add (local.get $src) (local.get $n)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $src) (local.get $e)))
      (i64.store (local.get $dst) (i64.load (local.get $src)))
      (local.set $src (i32.add (local.get $src) (i32.const 8)))
      (local.set $dst (i32.add (local.get $dst) (i32.const 8)))
      (br $l))))

;; $m_fnv_on(h, p, len) -> i64: FNV-1a 64 continued from h over the bytes [p, p + len), in address
;; order: h <- (h xor byte) x 0x100000001b3, wrapping. Reads memory only.
;;   h: the running hash. p: start address, used as the moving pointer. len: bytes.
(func $m_fnv_on (param $h i64) (param $p i32) (param $len i32) (result i64)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (local.get $len)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; $m_fnv(p, len) -> i64: FNV-1a 64 over [p, p + len) from the offset basis 0xcbf29ce484222325
;; (SPEC_S5 sections 1 and 6). Reads memory only.
(func $m_fnv (param $p i32) (param $len i32) (result i64)
  (call $m_fnv_on (i64.const 0xcbf29ce484222325) (local.get $p) (local.get $len)))

;; $m_post(t, dir, q, price): write one tier-5 ledger row (SPEC_S5 sections 2, 3 and 5, SPEC.md
;; section 6; referee `Mirror`).
;;   t: steps5 at the post. dir: 1 coarsen, 2 refine, 3 the force pass, 4 both transitions.
;;   q: the energy moved, kJ/mol. price: a count (molecules handed over, or In and Out pairs).
;; Reads ledger_count @60. Writes one $LEDGER row, then ledger_count.
;; Must not break: a post at 256 rows executes unreachable (the referee asserts no script reaches it);
;; the count is stored last.
(func $m_post (param $t i64) (param $dir i32) (param $q f64) (param $price f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (global.get $HEAD0)))  ;; ledger_count
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (unreachable)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (local.get $t))  ;; t
  (i32.store offset=8 (local.get $row) (i32.const 5))  ;; tier 5
  (i32.store offset=12 (local.get $row) (local.get $dir))  ;; dir
  (f64.store offset=16 (local.get $row) (local.get $q))  ;; quantity
  (f64.store offset=24 (local.get $row) (local.get $price))  ;; price
  (i32.store offset=60 (global.get $HEAD0) (i32.add (local.get $c) (i32.const 1))))  ;; ledger_count

;; $m_site(s) -> i32: site s's byte offset in the site regions R5, V5, F5, RELV5, VB5: 24 s.
(func $m_site (param $s i32) (result i32)
  (i32.mul (local.get $s) (i32.const 24)))

;; $m_mol(m) -> i32: molecule m's record in $MOL5, $MOL5 + 32 m (shift by 5).
(func $m_mol (param $m i32) (result i32)
  (i32.add (global.get $MOL5) (i32.shl (local.get $m) (i32.const 5))))

;; $m_elem(c) -> i32: cell c's element record in $ELEM5, $ELEM5 + 32 c (shift by 5).
(func $m_elem (param $c i32) (result i32)
  (i32.add (global.get $ELEM5) (i32.shl (local.get $c) (i32.const 5))))

;; $m_mass(k) -> f64: MASS[k] of a molecule's site k (SPEC_S5 section 3): the oxygen's for k = 0, a
;; hydrogen's for k = 1, 2. amu.
(func $m_mass (param $k i32) (result f64)
  (if (result f64) (i32.eqz (local.get $k))
    (then (global.get $m_MO))
    (else (global.get $m_MH))))

;; $m_mt() -> f64: mt = (MASS[0] + MASS[1]) + MASS[2], the molecule's mass, amu (SPEC_S5 section 3;
;; the record's sum of MASS, whose -0.0 start changes no bit of a nonzero sum).
(func $m_mt (result f64)
  (f64.add (f64.add (global.get $m_MO) (global.get $m_MH)) (global.get $m_MH)))

;; $m_term(kind) -> i32: the address of the first TERM5 row of this kind, rows 0 to 7 ascending; 0 if
;; there is none (SPEC_S5 section 1B, Amendment 1 item 5). Reads TERM5.
(func $m_term (param $kind i32) (result i32)
  (local $t i32) (local $row i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $t) (i32.const 8)))
      (local.set $row (i32.add (global.get $TERM5) (i32.shl (local.get $t) (i32.const 6))))
      (if (i32.eq (i32.load offset=0 (local.get $row)) (local.get $kind))
        (then (return (local.get $row))))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $l)))
  (i32.const 0))

;; $m_kinds(kind) -> i32: the number of TERM5 rows of this kind (m_init refuses any count but one for
;; each of the kinds 1 to 4; SPEC_S5 section 1B). Reads TERM5.
(func $m_kinds (param $kind i32) (result i32)
  (local $t i32) (local $c i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $t) (i32.const 8)))
      (if (i32.eq
            (i32.load offset=0 (i32.add (global.get $TERM5) (i32.shl (local.get $t) (i32.const 6))))
            (local.get $kind))
        (then (local.set $c (i32.add (local.get $c) (i32.const 1)))))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $l)))
  (local.get $c))

;; $m_applies(row, sa, sb) -> i32: 1 iff the term row applies to a site pair of species sa and sb:
;; {ta, tb} equals {sa, sb} as an unordered pair, or ta and tb are both -1 (SPEC_S5 section 1B).
(func $m_applies (param $row i32) (param $sa i32) (param $sb i32) (result i32)
  (local $ta i32) (local $tb i32)
  (local.set $ta (i32.load offset=4 (local.get $row)))
  (local.set $tb (i32.load offset=8 (local.get $row)))
  (i32.or
    (i32.and (i32.eq (local.get $ta) (i32.const -1)) (i32.eq (local.get $tb) (i32.const -1)))
    (i32.or
      (i32.and (i32.eq (local.get $ta) (local.get $sa)) (i32.eq (local.get $tb) (local.get $sb)))
      (i32.and (i32.eq (local.get $ta) (local.get $sb)) (i32.eq (local.get $tb) (local.get $sa))))))

;; $m_charge(sp) -> f64: the charge of species sp, SPECIES5 row sp (0 the oxygen, 1 a hydrogen),
;; elementary charges (SPEC_S5 section 1B). A site's species is 0 for site 0 of its molecule, 1 else.
(func $m_charge (param $sp i32) (result f64)
  (f64.load offset=0 (i32.add (global.get $SPECIES5) (i32.shl (local.get $sp) (i32.const 4)))))

;; $m_round(x) -> f64: Rust's round, half away from zero (SPEC_S5 section 3): t = trunc(x),
;; fr = x - t, t + copysign(1.0, x) when |fr| >= 0.5, else t.
;; Must not break: this is NOT round to nearest even; the minimum image and the marks depend on it.
(func $m_round (param $x f64) (result f64)
  (local $t f64) (local $fr f64)
  (local.set $t (f64.trunc (local.get $x)))
  (local.set $fr (f64.sub (local.get $x) (local.get $t)))
  (if (result f64) (f64.ge (f64.abs (local.get $fr)) (f64.const 0.5))
    (then (f64.add (local.get $t) (f64.copysign (f64.const 1.0) (local.get $x))))
    (else (local.get $t))))

;; $m_image(d) -> f64: d minus the box's nearest multiple, d - (L round(d / L)), L = side5 (SPEC_S5
;; sections 5 and 7: x and y only; z is not periodic). Reads side5 @648.
(func $m_image (param $d f64) (result f64)
  (f64.sub (local.get $d)
    (f64.mul (f64.load offset=648 (global.get $HEAD0))  ;; side5
      (call $m_round (f64.div (local.get $d) (f64.load offset=648 (global.get $HEAD0)))))))  ;; side5

;; $m_dot(a, b) -> f64: (a0 b0 + a1 b1) + a2 b2 (SPEC_S5 section 3; the record's `dot`).
(func $m_dot (param $a0 f64) (param $a1 f64) (param $a2 f64) (param $b0 f64) (param $b1 f64) (param $b2 f64)
  (result f64)
  (f64.add
    (f64.add (f64.mul (local.get $a0) (local.get $b0)) (f64.mul (local.get $a1) (local.get $b1)))
    (f64.mul (local.get $a2) (local.get $b2))))

;; $m_lowest(m) -> i32: 1 iff m is the lowest member of its composite: grp[m] = -1 (a lone molecule),
;; or no molecule below m has grp[m] (SPEC_S5 sections 5 and 7, "by its lowest member"). Reads MOL5.
(func $m_lowest (param $m i32) (result i32)
  (local $g i32) (local $mm i32)
  (local.set $g (i32.load offset=8 (call $m_mol (local.get $m))))  ;; grp
  (if (i32.lt_s (local.get $g) (i32.const 0)) (then (return (i32.const 1))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $mm) (local.get $m)))
      (if (i32.eq (i32.load offset=8 (call $m_mol (local.get $mm))) (local.get $g))
        (then (return (i32.const 0))))
      (local.set $mm (i32.add (local.get $mm) (i32.const 1)))
      (br $l)))
  (i32.const 1))

;; $m_member(m, mm) -> i32: 1 iff molecule mm is in m's composite: mm = m, or grp[m] >= 0 and
;; grp[mm] = grp[m] (SPEC_S5 section 5: [m] if grp[m] = -1, else every molecule of the group). Reads MOL5.
(func $m_member (param $m i32) (param $mm i32) (result i32)
  (local $g i32)
  (if (i32.eq (local.get $mm) (local.get $m)) (then (return (i32.const 1))))
  (local.set $g (i32.load offset=8 (call $m_mol (local.get $m))))  ;; grp
  (i32.and (i32.ge_s (local.get $g) (i32.const 0))
    (i32.eq (i32.load offset=8 (call $m_mol (local.get $mm))) (local.get $g))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S5 section 3: SHAKE

;; $m_con(pa, a, b, d2, rx, ry, rz) -> f64: one SHAKE constraint on the molecule whose three sites are
;; at pa in R5 (SPEC_S5 section 3; record `shake`, tip3p.rs:444): s = p_a - p_b; diff = d2 - dot(s, s);
;; g = diff / ((2.0 dot(s, r)) ((1.0 / MASS[a]) + (1.0 / MASS[b]))); per axis p_a = p_a + ((g r) /
;; MASS[a]) and p_b = p_b - ((g r) / MASS[b]).
;;   pa: site 3m's record in R5. a, b: the constraint's sites (0 to 2). d2: its squared distance.
;;   rx, ry, rz: r = q_a - q_b, the bond of the rigid molecule before the step.
;; Result: |diff / d2|, the constraint's relative error before the correction.
;; Reads and writes the two sites in R5.
(func $m_con (param $pa i32) (param $a i32) (param $b i32) (param $d2 f64)
  (param $rx f64) (param $ry f64) (param $rz f64) (result f64)
  (local $sa i32) (local $sb i32) (local $ma f64) (local $mb f64)
  (local $sx f64) (local $sy f64) (local $sz f64) (local $diff f64) (local $g f64)
  (local.set $sa (i32.add (local.get $pa) (call $m_site (local.get $a))))
  (local.set $sb (i32.add (local.get $pa) (call $m_site (local.get $b))))
  (local.set $ma (call $m_mass (local.get $a)))
  (local.set $mb (call $m_mass (local.get $b)))
  ;; s = p_a - p_b
  (local.set $sx (f64.sub (f64.load offset=0 (local.get $sa)) (f64.load offset=0 (local.get $sb))))
  (local.set $sy (f64.sub (f64.load offset=8 (local.get $sa)) (f64.load offset=8 (local.get $sb))))
  (local.set $sz (f64.sub (f64.load offset=16 (local.get $sa)) (f64.load offset=16 (local.get $sb))))
  ;; diff = d2 - dot(s, s)
  (local.set $diff
    (f64.sub (local.get $d2)
      (call $m_dot (local.get $sx) (local.get $sy) (local.get $sz) (local.get $sx) (local.get $sy) (local.get $sz))))
  ;; g = diff / ((2.0 dot(s, r)) ((1.0 / MASS[a]) + (1.0 / MASS[b])))
  (local.set $g
    (f64.div (local.get $diff)
      (f64.mul
        (f64.mul (f64.const 2.0)
          (call $m_dot (local.get $sx) (local.get $sy) (local.get $sz) (local.get $rx) (local.get $ry) (local.get $rz)))
        (f64.add (f64.div (f64.const 1.0) (local.get $ma)) (f64.div (f64.const 1.0) (local.get $mb))))))
  ;; per axis: site a gains (g r) / MASS[a], site b loses (g r) / MASS[b]
  (f64.store offset=0 (local.get $sa)
    (f64.add (f64.load offset=0 (local.get $sa)) (f64.div (f64.mul (local.get $g) (local.get $rx)) (local.get $ma))))
  (f64.store offset=0 (local.get $sb)
    (f64.sub (f64.load offset=0 (local.get $sb)) (f64.div (f64.mul (local.get $g) (local.get $rx)) (local.get $mb))))
  (f64.store offset=8 (local.get $sa)
    (f64.add (f64.load offset=8 (local.get $sa)) (f64.div (f64.mul (local.get $g) (local.get $ry)) (local.get $ma))))
  (f64.store offset=8 (local.get $sb)
    (f64.sub (f64.load offset=8 (local.get $sb)) (f64.div (f64.mul (local.get $g) (local.get $ry)) (local.get $mb))))
  (f64.store offset=16 (local.get $sa)
    (f64.add (f64.load offset=16 (local.get $sa)) (f64.div (f64.mul (local.get $g) (local.get $rz)) (local.get $ma))))
  (f64.store offset=16 (local.get $sb)
    (f64.sub (f64.load offset=16 (local.get $sb)) (f64.div (f64.mul (local.get $g) (local.get $rz)) (local.get $mb))))
  (f64.abs (f64.div (local.get $diff) (local.get $d2))))

;; $m_shake(pa, q) (SPEC_S5 section 3; record `shake`, tip3p.rs:444): move the three sites p at pa in
;; R5, a step taken from the rigid sites q, back onto the rigid shape along q's bonds.
;;   pa: site 3m's record in R5, p in place. q0x to q2z: the rigid sites before the step (O, H, H).
;; hh = (2.0 OH) sinh, sinh from CONST5 @0; constraints in order (0, 1, OH OH), (0, 2, OH OH),
;; (1, 2, hh hh); each bond r = q_a - q_b is formed once, the same bits each sweep.
;; Reads CONST5's sinh. Writes the molecule's three sites in R5.
;; Must not break: at most 200 sweeps; worst from 0.0 each sweep; worst = max(worst, |diff / d2|) for
;; each constraint in order; the test worst < 1e-12 only after the third.
(func $m_shake (param $pa i32)
  (param $q0x f64) (param $q0y f64) (param $q0z f64)
  (param $q1x f64) (param $q1y f64) (param $q1z f64)
  (param $q2x f64) (param $q2y f64) (param $q2z f64)
  (local $sweep i32) (local $hh f64) (local $oh2 f64) (local $hh2 f64) (local $worst f64)
  (local $r01x f64) (local $r01y f64) (local $r01z f64)
  (local $r02x f64) (local $r02y f64) (local $r02z f64)
  (local $r12x f64) (local $r12y f64) (local $r12z f64)
  (local.set $hh (f64.mul (f64.mul (f64.const 2.0) (global.get $m_OH)) (f64.load offset=0 (global.get $CONST5))))
  (local.set $oh2 (f64.mul (global.get $m_OH) (global.get $m_OH)))
  (local.set $hh2 (f64.mul (local.get $hh) (local.get $hh)))
  (local.set $r01x (f64.sub (local.get $q0x) (local.get $q1x)))
  (local.set $r01y (f64.sub (local.get $q0y) (local.get $q1y)))
  (local.set $r01z (f64.sub (local.get $q0z) (local.get $q1z)))
  (local.set $r02x (f64.sub (local.get $q0x) (local.get $q2x)))
  (local.set $r02y (f64.sub (local.get $q0y) (local.get $q2y)))
  (local.set $r02z (f64.sub (local.get $q0z) (local.get $q2z)))
  (local.set $r12x (f64.sub (local.get $q1x) (local.get $q2x)))
  (local.set $r12y (f64.sub (local.get $q1y) (local.get $q2y)))
  (local.set $r12z (f64.sub (local.get $q1z) (local.get $q2z)))
  ;; one sweep: the three constraints in order, then the tolerance
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $sweep) (i32.const 200)))
      (local.set $worst (f64.const 0.0))
      (local.set $worst
        (f64.max (local.get $worst)
          (call $m_con (local.get $pa) (i32.const 0) (i32.const 1) (local.get $oh2)
            (local.get $r01x) (local.get $r01y) (local.get $r01z))))
      (local.set $worst
        (f64.max (local.get $worst)
          (call $m_con (local.get $pa) (i32.const 0) (i32.const 2) (local.get $oh2)
            (local.get $r02x) (local.get $r02y) (local.get $r02z))))
      (local.set $worst
        (f64.max (local.get $worst)
          (call $m_con (local.get $pa) (i32.const 1) (i32.const 2) (local.get $hh2)
            (local.get $r12x) (local.get $r12y) (local.get $r12z))))
      (br_if $d (f64.lt (local.get $worst) (f64.const 0x1.19799812dea11p-40)))
      (local.set $sweep (i32.add (local.get $sweep) (i32.const 1)))
      (br $l))))

;; $m_travel2(p, pv, dt): THE TRAVEL of two molecules, one a lane (SPEC_S5 Amendments 9 item 1 and 11 item 2).
;; The molecules are m at p and m + 1 at p + 72 in R5, their velocities at pv and pv + 72 in V5. Lane 0 is
;; molecule m and lane 1 is m + 1: every f64x2 instruction below is $m_step's step 3, $m_shake and $m_con on
;; one molecule a lane, operation for operation, and a lane never reads the other. Each molecule is carried
;; in its own grain: its nine coordinates are read once, moved, constrained and written once.
;; A lane's sweeps stop at ITS worst < 1e-12 or at 200 sweeps: once its bit of $done is set, v128.bitselect
;; keeps its sites as they are, so a finished molecule is not touched again.
;; Reads CONST5's sinh. Writes both molecules' sites in R5 and V5.
;; Must not break: every expression is $m_con's, in $m_con's order; f64x2.max is f64.max a lane; no lane is
;; reduced into the other; no relaxed instruction.
(func $m_travel2 (param $p i32) (param $pv i32) (param $dt f64)
  (local $sweep i32)
  (local $hh f64) (local $oh2 v128) (local $hh2 v128) (local $ioh v128) (local $ihh v128)
  (local $mo v128) (local $mh v128) (local $dtv v128) (local $tol v128) (local $two v128)
  (local $done v128) (local $w v128)
  (local $sx v128) (local $sy v128) (local $sz v128) (local $diff v128) (local $g v128)
  (local $q0x v128) (local $q0y v128) (local $q0z v128) (local $p0x v128) (local $p0y v128) (local $p0z v128)
  (local $q1x v128) (local $q1y v128) (local $q1z v128) (local $p1x v128) (local $p1y v128) (local $p1z v128)
  (local $q2x v128) (local $q2y v128) (local $q2z v128) (local $p2x v128) (local $p2y v128) (local $p2z v128)
  (local $r01x v128) (local $r01y v128) (local $r01z v128)
  (local $r02x v128) (local $r02y v128) (local $r02z v128)
  (local $r12x v128) (local $r12y v128) (local $r12z v128)
  (local.set $hh (f64.mul (f64.mul (f64.const 2.0) (global.get $m_OH)) (f64.load offset=0 (global.get $CONST5))))
  (local.set $oh2 (f64x2.splat (f64.mul (global.get $m_OH) (global.get $m_OH))))
  (local.set $hh2 (f64x2.splat (f64.mul (local.get $hh) (local.get $hh))))
  ;; (1.0 / MASS[a]) + (1.0 / MASS[b]) for an O-H bond and for the H-H bond: the same bits at every use
  (local.set $ioh (f64x2.splat (f64.add (f64.div (f64.const 1.0) (global.get $m_MO)) (f64.div (f64.const 1.0) (global.get $m_MH)))))
  (local.set $ihh (f64x2.splat (f64.add (f64.div (f64.const 1.0) (global.get $m_MH)) (f64.div (f64.const 1.0) (global.get $m_MH)))))
  (local.set $mo (f64x2.splat (global.get $m_MO)))
  (local.set $mh (f64x2.splat (global.get $m_MH)))
  (local.set $dtv (f64x2.splat (local.get $dt)))
  (local.set $tol (f64x2.splat (f64.const 0x1.19799812dea11p-40)))
  (local.set $two (f64x2.splat (f64.const 2.0)))
  ;; q = the old sites, molecule m in lane 0 and m + 1 in lane 1; p = q + (v dt)
  (local.set $q0x (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=0 (local.get $p))) (f64.load offset=72 (local.get $p))))
  (local.set $p0x (f64x2.add (local.get $q0x)
    (f64x2.mul (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=0 (local.get $pv))) (f64.load offset=72 (local.get $pv))) (local.get $dtv))))
  (local.set $q0y (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=8 (local.get $p))) (f64.load offset=80 (local.get $p))))
  (local.set $p0y (f64x2.add (local.get $q0y)
    (f64x2.mul (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=8 (local.get $pv))) (f64.load offset=80 (local.get $pv))) (local.get $dtv))))
  (local.set $q0z (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=16 (local.get $p))) (f64.load offset=88 (local.get $p))))
  (local.set $p0z (f64x2.add (local.get $q0z)
    (f64x2.mul (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=16 (local.get $pv))) (f64.load offset=88 (local.get $pv))) (local.get $dtv))))
  (local.set $q1x (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=24 (local.get $p))) (f64.load offset=96 (local.get $p))))
  (local.set $p1x (f64x2.add (local.get $q1x)
    (f64x2.mul (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=24 (local.get $pv))) (f64.load offset=96 (local.get $pv))) (local.get $dtv))))
  (local.set $q1y (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=32 (local.get $p))) (f64.load offset=104 (local.get $p))))
  (local.set $p1y (f64x2.add (local.get $q1y)
    (f64x2.mul (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=32 (local.get $pv))) (f64.load offset=104 (local.get $pv))) (local.get $dtv))))
  (local.set $q1z (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=40 (local.get $p))) (f64.load offset=112 (local.get $p))))
  (local.set $p1z (f64x2.add (local.get $q1z)
    (f64x2.mul (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=40 (local.get $pv))) (f64.load offset=112 (local.get $pv))) (local.get $dtv))))
  (local.set $q2x (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=48 (local.get $p))) (f64.load offset=120 (local.get $p))))
  (local.set $p2x (f64x2.add (local.get $q2x)
    (f64x2.mul (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=48 (local.get $pv))) (f64.load offset=120 (local.get $pv))) (local.get $dtv))))
  (local.set $q2y (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=56 (local.get $p))) (f64.load offset=128 (local.get $p))))
  (local.set $p2y (f64x2.add (local.get $q2y)
    (f64x2.mul (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=56 (local.get $pv))) (f64.load offset=128 (local.get $pv))) (local.get $dtv))))
  (local.set $q2z (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=64 (local.get $p))) (f64.load offset=136 (local.get $p))))
  (local.set $p2z (f64x2.add (local.get $q2z)
    (f64x2.mul (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=64 (local.get $pv))) (f64.load offset=136 (local.get $pv))) (local.get $dtv))))
  ;; each bond r = q_a - q_b, formed once
  (local.set $r01x (f64x2.sub (local.get $q0x) (local.get $q1x)))
  (local.set $r01y (f64x2.sub (local.get $q0y) (local.get $q1y)))
  (local.set $r01z (f64x2.sub (local.get $q0z) (local.get $q1z)))
  (local.set $r02x (f64x2.sub (local.get $q0x) (local.get $q2x)))
  (local.set $r02y (f64x2.sub (local.get $q0y) (local.get $q2y)))
  (local.set $r02z (f64x2.sub (local.get $q0z) (local.get $q2z)))
  (local.set $r12x (f64x2.sub (local.get $q1x) (local.get $q2x)))
  (local.set $r12y (f64x2.sub (local.get $q1y) (local.get $q2y)))
  (local.set $r12z (f64x2.sub (local.get $q1z) (local.get $q2z)))
  ;; the sweeps: constraints (0, 1, OH OH), (0, 2, OH OH), (1, 2, hh hh) in order
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $sweep) (i32.const 200)))
      (local.set $w (f64x2.splat (f64.const 0.0)))
      ;; constraint (0, 1): s = p_0 - p_1; diff = d2 - dot(s, s); g = diff / ((2.0 dot(s, r)) (1/M_0 + 1/M_1))
      (local.set $sx (f64x2.sub (local.get $p0x) (local.get $p1x)))
      (local.set $sy (f64x2.sub (local.get $p0y) (local.get $p1y)))
      (local.set $sz (f64x2.sub (local.get $p0z) (local.get $p1z)))
      (local.set $diff (f64x2.sub (local.get $oh2)
        (f64x2.add (f64x2.add (f64x2.mul (local.get $sx) (local.get $sx)) (f64x2.mul (local.get $sy) (local.get $sy))) (f64x2.mul (local.get $sz) (local.get $sz)))))
      (local.set $g (f64x2.div (local.get $diff)
        (f64x2.mul
          (f64x2.mul (local.get $two)
            (f64x2.add (f64x2.add (f64x2.mul (local.get $sx) (local.get $r01x)) (f64x2.mul (local.get $sy) (local.get $r01y))) (f64x2.mul (local.get $sz) (local.get $r01z))))
          (local.get $ioh))))
      (local.set $p0x (v128.bitselect (local.get $p0x) (f64x2.add (local.get $p0x) (f64x2.div (f64x2.mul (local.get $g) (local.get $r01x)) (local.get $mo))) (local.get $done)))
      (local.set $p1x (v128.bitselect (local.get $p1x) (f64x2.sub (local.get $p1x) (f64x2.div (f64x2.mul (local.get $g) (local.get $r01x)) (local.get $mh))) (local.get $done)))
      (local.set $p0y (v128.bitselect (local.get $p0y) (f64x2.add (local.get $p0y) (f64x2.div (f64x2.mul (local.get $g) (local.get $r01y)) (local.get $mo))) (local.get $done)))
      (local.set $p1y (v128.bitselect (local.get $p1y) (f64x2.sub (local.get $p1y) (f64x2.div (f64x2.mul (local.get $g) (local.get $r01y)) (local.get $mh))) (local.get $done)))
      (local.set $p0z (v128.bitselect (local.get $p0z) (f64x2.add (local.get $p0z) (f64x2.div (f64x2.mul (local.get $g) (local.get $r01z)) (local.get $mo))) (local.get $done)))
      (local.set $p1z (v128.bitselect (local.get $p1z) (f64x2.sub (local.get $p1z) (f64x2.div (f64x2.mul (local.get $g) (local.get $r01z)) (local.get $mh))) (local.get $done)))
      (local.set $w (f64x2.max (local.get $w) (f64x2.abs (f64x2.div (local.get $diff) (local.get $oh2)))))
      ;; constraint (0, 2): s = p_0 - p_2; diff = d2 - dot(s, s); g = diff / ((2.0 dot(s, r)) (1/M_0 + 1/M_2))
      (local.set $sx (f64x2.sub (local.get $p0x) (local.get $p2x)))
      (local.set $sy (f64x2.sub (local.get $p0y) (local.get $p2y)))
      (local.set $sz (f64x2.sub (local.get $p0z) (local.get $p2z)))
      (local.set $diff (f64x2.sub (local.get $oh2)
        (f64x2.add (f64x2.add (f64x2.mul (local.get $sx) (local.get $sx)) (f64x2.mul (local.get $sy) (local.get $sy))) (f64x2.mul (local.get $sz) (local.get $sz)))))
      (local.set $g (f64x2.div (local.get $diff)
        (f64x2.mul
          (f64x2.mul (local.get $two)
            (f64x2.add (f64x2.add (f64x2.mul (local.get $sx) (local.get $r02x)) (f64x2.mul (local.get $sy) (local.get $r02y))) (f64x2.mul (local.get $sz) (local.get $r02z))))
          (local.get $ioh))))
      (local.set $p0x (v128.bitselect (local.get $p0x) (f64x2.add (local.get $p0x) (f64x2.div (f64x2.mul (local.get $g) (local.get $r02x)) (local.get $mo))) (local.get $done)))
      (local.set $p2x (v128.bitselect (local.get $p2x) (f64x2.sub (local.get $p2x) (f64x2.div (f64x2.mul (local.get $g) (local.get $r02x)) (local.get $mh))) (local.get $done)))
      (local.set $p0y (v128.bitselect (local.get $p0y) (f64x2.add (local.get $p0y) (f64x2.div (f64x2.mul (local.get $g) (local.get $r02y)) (local.get $mo))) (local.get $done)))
      (local.set $p2y (v128.bitselect (local.get $p2y) (f64x2.sub (local.get $p2y) (f64x2.div (f64x2.mul (local.get $g) (local.get $r02y)) (local.get $mh))) (local.get $done)))
      (local.set $p0z (v128.bitselect (local.get $p0z) (f64x2.add (local.get $p0z) (f64x2.div (f64x2.mul (local.get $g) (local.get $r02z)) (local.get $mo))) (local.get $done)))
      (local.set $p2z (v128.bitselect (local.get $p2z) (f64x2.sub (local.get $p2z) (f64x2.div (f64x2.mul (local.get $g) (local.get $r02z)) (local.get $mh))) (local.get $done)))
      (local.set $w (f64x2.max (local.get $w) (f64x2.abs (f64x2.div (local.get $diff) (local.get $oh2)))))
      ;; constraint (1, 2): s = p_1 - p_2; diff = d2 - dot(s, s); g = diff / ((2.0 dot(s, r)) (1/M_1 + 1/M_2))
      (local.set $sx (f64x2.sub (local.get $p1x) (local.get $p2x)))
      (local.set $sy (f64x2.sub (local.get $p1y) (local.get $p2y)))
      (local.set $sz (f64x2.sub (local.get $p1z) (local.get $p2z)))
      (local.set $diff (f64x2.sub (local.get $hh2)
        (f64x2.add (f64x2.add (f64x2.mul (local.get $sx) (local.get $sx)) (f64x2.mul (local.get $sy) (local.get $sy))) (f64x2.mul (local.get $sz) (local.get $sz)))))
      (local.set $g (f64x2.div (local.get $diff)
        (f64x2.mul
          (f64x2.mul (local.get $two)
            (f64x2.add (f64x2.add (f64x2.mul (local.get $sx) (local.get $r12x)) (f64x2.mul (local.get $sy) (local.get $r12y))) (f64x2.mul (local.get $sz) (local.get $r12z))))
          (local.get $ihh))))
      (local.set $p1x (v128.bitselect (local.get $p1x) (f64x2.add (local.get $p1x) (f64x2.div (f64x2.mul (local.get $g) (local.get $r12x)) (local.get $mh))) (local.get $done)))
      (local.set $p2x (v128.bitselect (local.get $p2x) (f64x2.sub (local.get $p2x) (f64x2.div (f64x2.mul (local.get $g) (local.get $r12x)) (local.get $mh))) (local.get $done)))
      (local.set $p1y (v128.bitselect (local.get $p1y) (f64x2.add (local.get $p1y) (f64x2.div (f64x2.mul (local.get $g) (local.get $r12y)) (local.get $mh))) (local.get $done)))
      (local.set $p2y (v128.bitselect (local.get $p2y) (f64x2.sub (local.get $p2y) (f64x2.div (f64x2.mul (local.get $g) (local.get $r12y)) (local.get $mh))) (local.get $done)))
      (local.set $p1z (v128.bitselect (local.get $p1z) (f64x2.add (local.get $p1z) (f64x2.div (f64x2.mul (local.get $g) (local.get $r12z)) (local.get $mh))) (local.get $done)))
      (local.set $p2z (v128.bitselect (local.get $p2z) (f64x2.sub (local.get $p2z) (f64x2.div (f64x2.mul (local.get $g) (local.get $r12z)) (local.get $mh))) (local.get $done)))
      (local.set $w (f64x2.max (local.get $w) (f64x2.abs (f64x2.div (local.get $diff) (local.get $hh2)))))
      ;; a lane whose worst is under the tolerance is finished, and stays finished
      (local.set $done (v128.or (local.get $done) (f64x2.lt (local.get $w) (local.get $tol))))
      (br_if $d (i64x2.all_true (local.get $done)))
      (local.set $sweep (i32.add (local.get $sweep) (i32.const 1)))
      (br $l)))
  ;; r = p; v = (p - q) / dt
  (f64.store offset=0 (local.get $p) (f64x2.extract_lane 0 (local.get $p0x)))
  (f64.store offset=72 (local.get $p) (f64x2.extract_lane 1 (local.get $p0x)))
  (local.set $sx (f64x2.div (f64x2.sub (local.get $p0x) (local.get $q0x)) (local.get $dtv)))
  (f64.store offset=0 (local.get $pv) (f64x2.extract_lane 0 (local.get $sx)))
  (f64.store offset=72 (local.get $pv) (f64x2.extract_lane 1 (local.get $sx)))
  (f64.store offset=8 (local.get $p) (f64x2.extract_lane 0 (local.get $p0y)))
  (f64.store offset=80 (local.get $p) (f64x2.extract_lane 1 (local.get $p0y)))
  (local.set $sx (f64x2.div (f64x2.sub (local.get $p0y) (local.get $q0y)) (local.get $dtv)))
  (f64.store offset=8 (local.get $pv) (f64x2.extract_lane 0 (local.get $sx)))
  (f64.store offset=80 (local.get $pv) (f64x2.extract_lane 1 (local.get $sx)))
  (f64.store offset=16 (local.get $p) (f64x2.extract_lane 0 (local.get $p0z)))
  (f64.store offset=88 (local.get $p) (f64x2.extract_lane 1 (local.get $p0z)))
  (local.set $sx (f64x2.div (f64x2.sub (local.get $p0z) (local.get $q0z)) (local.get $dtv)))
  (f64.store offset=16 (local.get $pv) (f64x2.extract_lane 0 (local.get $sx)))
  (f64.store offset=88 (local.get $pv) (f64x2.extract_lane 1 (local.get $sx)))
  (f64.store offset=24 (local.get $p) (f64x2.extract_lane 0 (local.get $p1x)))
  (f64.store offset=96 (local.get $p) (f64x2.extract_lane 1 (local.get $p1x)))
  (local.set $sx (f64x2.div (f64x2.sub (local.get $p1x) (local.get $q1x)) (local.get $dtv)))
  (f64.store offset=24 (local.get $pv) (f64x2.extract_lane 0 (local.get $sx)))
  (f64.store offset=96 (local.get $pv) (f64x2.extract_lane 1 (local.get $sx)))
  (f64.store offset=32 (local.get $p) (f64x2.extract_lane 0 (local.get $p1y)))
  (f64.store offset=104 (local.get $p) (f64x2.extract_lane 1 (local.get $p1y)))
  (local.set $sx (f64x2.div (f64x2.sub (local.get $p1y) (local.get $q1y)) (local.get $dtv)))
  (f64.store offset=32 (local.get $pv) (f64x2.extract_lane 0 (local.get $sx)))
  (f64.store offset=104 (local.get $pv) (f64x2.extract_lane 1 (local.get $sx)))
  (f64.store offset=40 (local.get $p) (f64x2.extract_lane 0 (local.get $p1z)))
  (f64.store offset=112 (local.get $p) (f64x2.extract_lane 1 (local.get $p1z)))
  (local.set $sx (f64x2.div (f64x2.sub (local.get $p1z) (local.get $q1z)) (local.get $dtv)))
  (f64.store offset=40 (local.get $pv) (f64x2.extract_lane 0 (local.get $sx)))
  (f64.store offset=112 (local.get $pv) (f64x2.extract_lane 1 (local.get $sx)))
  (f64.store offset=48 (local.get $p) (f64x2.extract_lane 0 (local.get $p2x)))
  (f64.store offset=120 (local.get $p) (f64x2.extract_lane 1 (local.get $p2x)))
  (local.set $sx (f64x2.div (f64x2.sub (local.get $p2x) (local.get $q2x)) (local.get $dtv)))
  (f64.store offset=48 (local.get $pv) (f64x2.extract_lane 0 (local.get $sx)))
  (f64.store offset=120 (local.get $pv) (f64x2.extract_lane 1 (local.get $sx)))
  (f64.store offset=56 (local.get $p) (f64x2.extract_lane 0 (local.get $p2y)))
  (f64.store offset=128 (local.get $p) (f64x2.extract_lane 1 (local.get $p2y)))
  (local.set $sx (f64x2.div (f64x2.sub (local.get $p2y) (local.get $q2y)) (local.get $dtv)))
  (f64.store offset=56 (local.get $pv) (f64x2.extract_lane 0 (local.get $sx)))
  (f64.store offset=128 (local.get $pv) (f64x2.extract_lane 1 (local.get $sx)))
  (f64.store offset=64 (local.get $p) (f64x2.extract_lane 0 (local.get $p2z)))
  (f64.store offset=136 (local.get $p) (f64x2.extract_lane 1 (local.get $p2z)))
  (local.set $sx (f64x2.div (f64x2.sub (local.get $p2z) (local.get $q2z)) (local.get $dtv)))
  (f64.store offset=64 (local.get $pv) (f64x2.extract_lane 0 (local.get $sx)))
  (f64.store offset=136 (local.get $pv) (f64x2.extract_lane 1 (local.get $sx))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S5 section 3: the forces

;; $m_forces() -> f64: forces and potential energy at the present sites (SPEC_S5 section 3; record
;; `forces`, tip3p.rs:298), with the frame's pair kinds.
;; Result: asum_step, the sum of |k d| over the accumulated site pairs, from 0.0.
;; Reads n5, side5, floor5, ceil5, framed5, steps5, R5, MOL5, SPECIES5, TERM5. Writes F5, DEG5, SCR5,
;; epot5, maxdeg5, fine5, skip5, work5 and cprev (framed), one dir-3 ledger row (framed, nio > 0).
;; Must not break: pairs i < j in order, tested by the oxygens' minimum image against R_MOL R_MOL with
;; R_MOL = RC + 2.0 OH; the nine site pairs a outer, b inner; the COULOMB_SF row then the LJ_SF row;
;; e and k assigned by the Coulomb row and added to by the LJ row; F5 of i then of j after the nine;
;; the walls after every pair; an Out pair evaluated, accumulating only into pe_out.
(func $m_forces (result f64)
  (local $n i32) (local $i i32) (local $j i32) (local $a i32) (local $b i32) (local $m i32) (local $k i32)
  (local $framed i32) (local $now i32) (local $was i32) (local $kind i32) (local $nio i32)
  (local $crow i32) (local $lrow i32) (local $wrow i32) (local $ra i32) (local $rb i32) (local $pf i32)
  (local $mi i32) (local $mj i32) (local $fa i32) (local $fb i32) (local $sa i32) (local $sb i32)
  (local $deg i32) (local $big i32)
  (local $coul f64) (local $rc f64) (local $rc2 f64) (local $sig f64) (local $eps f64) (local $rcl f64)
  (local $s6c f64) (local $s12c f64) (local $vlj f64) (local $flj f64) (local $rmol f64)
  (local $L f64) (local $ox f64) (local $oy f64) (local $oz f64) (local $shx f64) (local $shy f64)
  (local $oox f64) (local $ooy f64)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $r2 f64) (local $inv f64) (local $r f64)
  (local $qq f64) (local $e f64) (local $kf f64) (local $s2 f64) (local $s6 f64) (local $u f64)
  (local $ep f64) (local $pe_in f64) (local $pe_out f64) (local $asum f64)
  (local $e4 f64) (local $e24 f64) (local $sig2 f64) (local $rmol2 f64) (local $roo f64)
  (local $px f64) (local $py f64) (local $pz f64)
  (local $ix f64) (local $iy f64) (local $iz f64)
  (local $vecok i32) (local $blim i32)
  (local $vdx v128) (local $vdy v128) (local $vdz v128) (local $vr2 v128) (local $vin v128) (local $vinv v128)
  (local $vr v128) (local $ve v128) (local $vk v128) (local $vqq v128) (local $vpx v128) (local $vpy v128) (local $vpz v128)
  (local $lane i32) (local $vok i32) (local $pm i32)
  (local $vox v128) (local $voy v128) (local $voz v128) (local $vshx v128) (local $vshy v128) (local $voox v128) (local $vooy v128) (local $vroo v128)
  (local $ixv v128) (local $iyv v128) (local $izv v128) (local $Lv v128) (local $nearv v128) (local $hlxv v128) (local $hlyv v128) (local $rmol2v v128) (local $signv v128) (local $onev v128)
  (local $near f64) (local $hlx f64) (local $hly f64)
  (local $irc f64) (local $irc2 f64) (local $ch0 f64) (local $ch1 f64) (local $capm i32) (local $lapm i32)
  (local $z f64) (local $mt f64) (local $kw f64) (local $fl f64) (local $ce f64) (local $push f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $framed (i32.load offset=688 (global.get $HEAD0)))  ;; framed5
  (local.set $L (f64.load offset=648 (global.get $HEAD0)))  ;; side5
  ;; F5 and DEG5 to zero: 10368 = 432 sites x 24 bytes; 576 = 144 molecules x 4 bytes. epot5, pe_in,
  ;; pe_out, nio and asum_step start at zero as locals.
  (call $m_zero (global.get $F5) (i32.const 10368))
  (call $m_zero (global.get $DEG5) (i32.const 576))
  ;; the rows' constants, read at each pass: COULOMB, RC from the COULOMB_SF row; sigma, epsilon, RC,
  ;; x6, x12 from the LJ_SF row
  (local.set $crow (call $m_term (i32.const 1)))
  (local.set $lrow (call $m_term (i32.const 2)))
  (local.set $coul (f64.load offset=16 (local.get $crow)))
  (local.set $rc (f64.load offset=24 (local.get $crow)))
  (local.set $sig (f64.load offset=16 (local.get $lrow)))
  (local.set $eps (f64.load offset=24 (local.get $lrow)))
  ;; 4.0 EPSILON and 24.0 EPSILON, formed once a pass (Amendment 10 item 3)
  (local.set $e4 (f64.mul (f64.const 4.0) (local.get $eps)))
  (local.set $e24 (f64.mul (f64.const 24.0) (local.get $eps)))
  (local.set $rcl (f64.load offset=32 (local.get $lrow)))
  (local.set $s6c (f64.load offset=40 (local.get $lrow)))
  (local.set $s12c (f64.load offset=48 (local.get $lrow)))
  ;; vlj_c = (4.0 epsilon) (s12c - s6c); flj_c = ((24.0 epsilon) ((2.0 s12c) - s6c)) / RC; rc2 = RC RC
  (local.set $vlj
    (f64.mul (local.get $e4) (f64.sub (local.get $s12c) (local.get $s6c))))
  (local.set $flj
    (f64.div
      (f64.mul (local.get $e24)
        (f64.sub (f64.mul (f64.const 2.0) (local.get $s12c)) (local.get $s6c)))
      (local.get $rcl)))
  (local.set $rc2 (f64.mul (local.get $rc) (local.get $rc)))
  ;; R_MOL = RC + 2.0 OH (SPEC_S5 section 1B)
  (local.set $rmol (f64.add (local.get $rc) (f64.mul (f64.const 2.0) (global.get $m_OH))))
  ;; formed once a pass, the same bits as at every use before (Amendment 10 item 3)
  (local.set $sig2 (f64.mul (local.get $sig) (local.get $sig)))
  (local.set $rmol2 (f64.mul (local.get $rmol) (local.get $rmol)))
  ;; the nearest image without a division (Amendment 9 item 3). For |o| < 1.4999 L the quotient o / L is under 1.5
  ;; in magnitude, so round(o / L) is 0 or 1 with o's sign, and it is 1 exactly when |o| >= L / 2: L / 2 is exact,
  ;; division rounds monotonically, and the double below L / 2 divides to at most 0.5 - 2^-54, itself a double.
  ;; hlx and hly are the same L / 2, held twice so that each axis has its own text. Beyond 1.4999 L, $m_round.
  (local.set $near (f64.mul (f64.const 1.4999) (local.get $L)))
  (local.set $hlx (f64.mul (f64.const 0.5) (local.get $L)))
  (local.set $hly (f64.mul (f64.const 0.5) (local.get $L)))
  (local.set $Lv (f64x2.splat (local.get $L)))
  (local.set $nearv (f64x2.splat (local.get $near)))
  (local.set $hlxv (f64x2.splat (local.get $hlx)))
  (local.set $hlyv (f64x2.splat (local.get $hly)))
  (local.set $rmol2v (f64x2.splat (local.get $rmol2)))
  (local.set $signv (v128.const i64x2 0x8000000000000000 0x8000000000000000))
  (local.set $onev (f64x2.splat (f64.const 1.0)))
  ;; read once a pass and held (Amendment 9 item 2), each the same bits as at every use before: 1.0 / RC and
  ;; 1.0 / rc2; the two species' charges; and for each of the four species pairs (sa, sb), bit 2 sa + sb of
  ;; capm (the COULOMB_SF row) and lapm (the LJ_SF row) is $m_applies(row, sa, sb)
  (local.set $irc (f64.div (f64.const 1.0) (local.get $rc)))
  (local.set $irc2 (f64.div (f64.const 1.0) (local.get $rc2)))
  (local.set $ch0 (call $m_charge (i32.const 0)))
  (local.set $ch1 (call $m_charge (i32.const 1)))
  (local.set $capm
    (i32.or (i32.or (i32.shl (call $m_applies (local.get $crow) (i32.const 0) (i32.const 0)) (i32.const 0)) (i32.shl (call $m_applies (local.get $crow) (i32.const 0) (i32.const 1)) (i32.const 1)))
      (i32.or (i32.shl (call $m_applies (local.get $crow) (i32.const 1) (i32.const 0)) (i32.const 2)) (i32.shl (call $m_applies (local.get $crow) (i32.const 1) (i32.const 1)) (i32.const 3)))))
  (local.set $lapm
    (i32.or (i32.or (i32.shl (call $m_applies (local.get $lrow) (i32.const 0) (i32.const 0)) (i32.const 0)) (i32.shl (call $m_applies (local.get $lrow) (i32.const 0) (i32.const 1)) (i32.const 1)))
      (i32.or (i32.shl (call $m_applies (local.get $lrow) (i32.const 1) (i32.const 0)) (i32.const 2)) (i32.shl (call $m_applies (local.get $lrow) (i32.const 1) (i32.const 1)) (i32.const 3)))))
  ;; one pass of the outer loop: molecule i against every j above it
  (block $id
    (loop $il
      (br_if $id (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      ;; molecule i's oxygen, read once for all its pairs (Amendment 11 item 4)
      (local.set $ra (i32.add (global.get $R5) (i32.mul (i32.mul (local.get $i) (i32.const 3)) (i32.const 24))))
      (local.set $ix (f64.load offset=0 (local.get $ra)))
      (local.set $iy (f64.load offset=8 (local.get $ra)))
      (local.set $iz (f64.load offset=16 (local.get $ra)))
      (local.set $ixv (f64x2.splat (local.get $ix)))
      (local.set $iyv (f64x2.splat (local.get $iy)))
      (local.set $izv (f64x2.splat (local.get $iz)))
      (local.set $lane (i32.const 0))
      ;; one pass: the pair (i, j)
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_u (local.get $j) (local.get $n)))
          (block $next
            ;; o = r[3i] - r[3j]; shift = (L round(o_x / L), L round(o_y / L), 0.0); oo = o - shift
            ;; THE PAIR TEST ON TWO LANES (SPEC_S5 Amendment 12 item 1): at an even place in the row the test of j and
            ;; of j + 1 is formed at once, lane 0 for j and lane 1 for j + 1, each lane the scalar text of the else
            ;; arm operation for operation; a lane's molecule is then taken or left by its own bit of $pm. When either
            ;; oxygen separation is not under 1.4999 L the two take the scalar text, $m_round and all.
            (if (i32.eqz (local.get $lane))
              (then
                (local.set $rb (i32.add (global.get $R5) (i32.mul (i32.mul (local.get $j) (i32.const 3)) (i32.const 24))))
                (local.set $ra (i32.add (local.get $rb) (select (i32.const 72) (i32.const 0) (i32.lt_u (i32.add (local.get $j) (i32.const 1)) (local.get $n)))))
                (local.set $vox (f64x2.sub (local.get $ixv) (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=0 (local.get $rb))) (f64.load offset=0 (local.get $ra)))))
                (local.set $voy (f64x2.sub (local.get $iyv) (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=8 (local.get $rb))) (f64.load offset=8 (local.get $ra)))))
                (local.set $voz (f64x2.sub (local.get $izv) (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=16 (local.get $rb))) (f64.load offset=16 (local.get $ra)))))
                (local.set $vok
                  (i64x2.all_true
                    (v128.and (f64x2.lt (f64x2.abs (local.get $vox)) (local.get $nearv)) (f64x2.lt (f64x2.abs (local.get $voy)) (local.get $nearv)))))
                ;; round(o / L) a lane: o's sign, and 1.0 when |o| >= L / 2 (copysign(1.0, o) or copysign(0.0, o))
                (local.set $vshx
                  (f64x2.mul (local.get $Lv)
                    (v128.or (v128.and (local.get $vox) (local.get $signv))
                      (v128.and (f64x2.ge (f64x2.abs (local.get $vox)) (local.get $hlxv)) (local.get $onev)))))
                (local.set $vshy
                  (f64x2.mul (local.get $Lv)
                    (v128.or (v128.and (local.get $voy) (local.get $signv))
                      (v128.and (f64x2.ge (f64x2.abs (local.get $voy)) (local.get $hlyv)) (local.get $onev)))))
                (local.set $voox (f64x2.sub (local.get $vox) (local.get $vshx)))
                (local.set $vooy (f64x2.sub (local.get $voy) (local.get $vshy)))
                (local.set $vroo
                  (f64x2.add
                    (f64x2.add (f64x2.mul (local.get $voox) (local.get $voox)) (f64x2.mul (local.get $vooy) (local.get $vooy)))
                    (f64x2.mul (local.get $voz) (local.get $voz))))
                (local.set $pm (i64x2.bitmask (v128.not (f64x2.ge (local.get $vroo) (local.get $rmol2v)))))))
            (if (local.get $vok)
              (then
                ;; the lane's bit clear is roo >= R_MOL R_MOL: the next pair
                (br_if $next (i32.eqz (i32.and (i32.shr_u (local.get $pm) (local.get $lane)) (i32.const 1))))
                (local.set $rb (i32.add (global.get $R5) (i32.mul (i32.mul (local.get $j) (i32.const 3)) (i32.const 24))))
                (if (local.get $lane)
                  (then
                    (local.set $shx (f64x2.extract_lane 1 (local.get $vshx)))
                    (local.set $shy (f64x2.extract_lane 1 (local.get $vshy)))
                    (local.set $oox (f64x2.extract_lane 1 (local.get $voox)))
                    (local.set $ooy (f64x2.extract_lane 1 (local.get $vooy)))
                    (local.set $oz (f64x2.extract_lane 1 (local.get $voz)))
                    (local.set $roo (f64x2.extract_lane 1 (local.get $vroo))))
                  (else
                    (local.set $shx (f64x2.extract_lane 0 (local.get $vshx)))
                    (local.set $shy (f64x2.extract_lane 0 (local.get $vshy)))
                    (local.set $oox (f64x2.extract_lane 0 (local.get $voox)))
                    (local.set $ooy (f64x2.extract_lane 0 (local.get $vooy)))
                    (local.set $oz (f64x2.extract_lane 0 (local.get $voz)))
                    (local.set $roo (f64x2.extract_lane 0 (local.get $vroo))))))
              (else
                (local.set $rb (i32.add (global.get $R5) (i32.mul (i32.mul (local.get $j) (i32.const 3)) (i32.const 24))))
                (local.set $ox (f64.sub (local.get $ix) (f64.load offset=0 (local.get $rb))))
                (local.set $oy (f64.sub (local.get $iy) (f64.load offset=8 (local.get $rb))))
                (local.set $oz (f64.sub (local.get $iz) (f64.load offset=16 (local.get $rb))))
                (local.set $shx
                  (f64.mul (local.get $L)
                    (if (result f64) (f64.lt (f64.abs (local.get $ox)) (local.get $near))
                      (then
                        (select (f64.copysign (f64.const 1.0) (local.get $ox)) (f64.copysign (f64.const 0.0) (local.get $ox))
                          (f64.ge (f64.abs (local.get $ox)) (local.get $hlx))))
                      (else (call $m_round (f64.div (local.get $ox) (local.get $L)))))))
                (local.set $shy
                  (f64.mul (local.get $L)
                    (if (result f64) (f64.lt (f64.abs (local.get $oy)) (local.get $near))
                      (then
                        (select (f64.copysign (f64.const 1.0) (local.get $oy)) (f64.copysign (f64.const 0.0) (local.get $oy))
                          (f64.ge (f64.abs (local.get $oy)) (local.get $hly))))
                      (else (call $m_round (f64.div (local.get $oy) (local.get $L)))))))
                (local.set $oox (f64.sub (local.get $ox) (local.get $shx)))
                (local.set $ooy (f64.sub (local.get $oy) (local.get $shy)))
                (local.set $roo
                  (f64.add
                    (f64.add (f64.mul (local.get $oox) (local.get $oox)) (f64.mul (local.get $ooy) (local.get $ooy)))
                    (f64.mul (local.get $oz) (local.get $oz))))
                (br_if $next (f64.ge (local.get $roo) (local.get $rmol2)))))
            ;; the kind, framed only: 0 unframed, 2 Out, 3 In, 4 Live; Skip leaves the pair here
            (local.set $kind (i32.const 0))
            (if (local.get $framed)
              (then
                (local.set $mi (call $m_mol (local.get $i)))
                (local.set $mj (call $m_mol (local.get $j)))
                (local.set $now
                  (i32.and (i32.ne (i32.load offset=0 (local.get $mi)) (i32.const 0))
                    (i32.ne (i32.load offset=0 (local.get $mj)) (i32.const 0))))
                (local.set $was
                  (i32.and (i32.ne (i32.load offset=4 (local.get $mi)) (i32.const 0))
                    (i32.ne (i32.load offset=4 (local.get $mj)) (i32.const 0))))
                (if (i32.and (local.get $now) (local.get $was))
                  (then
                    (i64.store offset=792 (global.get $HEAD0)
                      (i64.add (i64.load offset=792 (global.get $HEAD0)) (i64.const 1)))  ;; skip5
                    (br $next)))
                (if (local.get $now)
                  (then
                    (local.set $kind (i32.const 2))
                    (i64.store offset=792 (global.get $HEAD0)
                      (i64.add (i64.load offset=792 (global.get $HEAD0)) (i64.const 1)))  ;; skip5
                    (local.set $nio (i32.add (local.get $nio) (i32.const 1))))
                  (else
                    (if (local.get $was)
                      (then
                        (local.set $kind (i32.const 3))
                        (local.set $nio (i32.add (local.get $nio) (i32.const 1))))
                      (else (local.set $kind (i32.const 4))))
                    (i64.store offset=784 (global.get $HEAD0)
                      (i64.add (i64.load offset=784 (global.get $HEAD0)) (i64.const 1)))))))  ;; fine5
            ;; u from 0.0 for the pair; fi and fj from 0.0 in SCR5 (144 = 18 f64)
            (local.set $u (f64.const 0.0))
            (v128.store offset=0 (global.get $SCR5) (v128.const i64x2 0 0))
            (v128.store offset=16 (global.get $SCR5) (v128.const i64x2 0 0))
            (v128.store offset=32 (global.get $SCR5) (v128.const i64x2 0 0))
            (v128.store offset=48 (global.get $SCR5) (v128.const i64x2 0 0))
            (v128.store offset=64 (global.get $SCR5) (v128.const i64x2 0 0))
            (v128.store offset=80 (global.get $SCR5) (v128.const i64x2 0 0))
            (v128.store offset=96 (global.get $SCR5) (v128.const i64x2 0 0))
            (v128.store offset=112 (global.get $SCR5) (v128.const i64x2 0 0))
            (v128.store offset=128 (global.get $SCR5) (v128.const i64x2 0 0))
            (local.set $a (i32.const 0))
            ;; one pass: site a of molecule i against the three sites of j
            (block $ad
              (loop $al
                (br_if $ad (i32.ge_u (local.get $a) (i32.const 3)))
                (local.set $b (i32.const 0))
                ;; the two hydrogens of j go as two lanes (Amendment 11 item 3) when the LJ_SF row does not apply
                ;; to (species of a, hydrogen); then the site loop below takes b = 0 alone
                (local.set $vecok
                  (i32.eqz (i32.and (i32.shr_u (local.get $lapm) (i32.or (i32.shl (i32.ne (local.get $a) (i32.const 0)) (i32.const 1)) (i32.const 1))) (i32.const 1))))
                (local.set $blim (select (i32.const 1) (i32.const 3) (local.get $vecok)))
                ;; one pass: the site pair (a, b)
                (block $bd
                  (loop $bl
                    (br_if $bd (i32.ge_u (local.get $b) (local.get $blim)))
                    (block $snext
                      ;; d = (r_i[a] - r_j[b]) - shift on x and y; z without a shift
                      ;; the oxygen-oxygen site pair IS the pair test's (Amendment 10 item 1): d = oo and r2 = its dot,
                      ;; the same expressions on the same operands
                      (if (i32.eqz (i32.or (local.get $a) (local.get $b)))
                        (then
                          (local.set $dx (local.get $oox))
                          (local.set $dy (local.get $ooy))
                          (local.set $dz (local.get $oz))
                          (local.set $r2 (local.get $roo)))
                        (else
                              (local.set $ra (i32.add (global.get $R5)
                                (i32.mul (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $a)) (i32.const 24))))
                              (local.set $rb (i32.add (global.get $R5)
                                (i32.mul (i32.add (i32.mul (local.get $j) (i32.const 3)) (local.get $b)) (i32.const 24))))
                              (local.set $dx
                                (f64.sub (f64.sub (f64.load offset=0 (local.get $ra)) (f64.load offset=0 (local.get $rb)))
                                  (local.get $shx)))
                              (local.set $dy
                                (f64.sub (f64.sub (f64.load offset=8 (local.get $ra)) (f64.load offset=8 (local.get $rb)))
                                  (local.get $shy)))
                              (local.set $dz (f64.sub (f64.load offset=16 (local.get $ra)) (f64.load offset=16 (local.get $rb))))
                              ;; r2 = (dx dx + dy dy) + dz dz; beyond the cutoff, the next site pair
                              (local.set $r2
                                (f64.add
                                  (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                                  (f64.mul (local.get $dz) (local.get $dz))))))
                      (br_if $snext (f64.ge (local.get $r2) (local.get $rc2)))
                      (local.set $inv (f64.div (f64.const 1.0) (f64.sqrt (local.get $r2))))
                      (local.set $r (f64.mul (local.get $r2) (local.get $inv)))
                      (local.set $sa (i32.ne (local.get $a) (i32.const 0)))
                      (local.set $sb (i32.ne (local.get $b) (i32.const 0)))
                      ;; kind 1, COULOMB_SF: qq = (COULOMB charge_a) charge_b;
                      ;; e = qq ((inv - (1.0 / RC)) + ((r - RC) / rc2)); k = (qq inv) ((inv inv) - (1.0 / rc2))
                      (local.set $e (f64.const 0.0))
                      (local.set $kf (f64.const 0.0))
                      (if (i32.and (i32.shr_u (local.get $capm) (i32.or (i32.shl (local.get $sa) (i32.const 1)) (local.get $sb))) (i32.const 1))
                        (then
                          (local.set $qq
                            (f64.mul (f64.mul (local.get $coul) (select (local.get $ch1) (local.get $ch0) (local.get $sa)))
                              (select (local.get $ch1) (local.get $ch0) (local.get $sb))))
                          (local.set $e
                            (f64.mul (local.get $qq)
                              (f64.add
                                (f64.sub (local.get $inv) (local.get $irc))
                                (f64.div (f64.sub (local.get $r) (local.get $rc)) (local.get $rc2)))))
                          (local.set $kf
                            (f64.mul (f64.mul (local.get $qq) (local.get $inv))
                              (f64.sub (f64.mul (local.get $inv) (local.get $inv))
                                (local.get $irc2))))))
                      ;; kind 2, LJ_SF, on the site pairs the row matches: s2 = (sigma sigma) / r2;
                      ;; s6 = (s2 s2) s2; e and k gain the shifted-force Lennard-Jones terms
                      (if (i32.and (i32.shr_u (local.get $lapm) (i32.or (i32.shl (local.get $sa) (i32.const 1)) (local.get $sb))) (i32.const 1))
                        (then
                          (local.set $s2 (f64.div (local.get $sig2) (local.get $r2)))
                          (local.set $s6 (f64.mul (f64.mul (local.get $s2) (local.get $s2)) (local.get $s2)))
                          (local.set $e
                            (f64.add (local.get $e)
                              (f64.add
                                (f64.sub
                                  (f64.mul (local.get $e4)
                                    (f64.sub (f64.mul (local.get $s6) (local.get $s6)) (local.get $s6)))
                                  (local.get $vlj))
                                (f64.mul (f64.sub (local.get $r) (local.get $rcl)) (local.get $flj)))))
                          (local.set $kf
                            (f64.add (local.get $kf)
                              (f64.sub
                                (f64.div
                                  (f64.mul (local.get $e24)
                                    (f64.sub (f64.mul (f64.mul (f64.const 2.0) (local.get $s6)) (local.get $s6))
                                      (local.get $s6)))
                                  (local.get $r2))
                                (f64.mul (local.get $flj) (local.get $inv)))))))
                      ;; u gains e for every kind
                      (local.set $u (f64.add (local.get $u) (local.get $e)))
                      ;; not for Out: epot gains e; fi[a] gains k d and fj[b] loses k d per axis;
                      ;; asum_step gains (|k dx| + |k dy|) + |k dz|
                      (if (i32.ne (local.get $kind) (i32.const 2))
                        (then
                          (local.set $ep (f64.add (local.get $ep) (local.get $e)))
                          ;; k d per axis, formed once: fi gains it, fj loses it, asum_step takes its size
                          (local.set $px (f64.mul (local.get $kf) (local.get $dx)))
                          (local.set $py (f64.mul (local.get $kf) (local.get $dy)))
                          (local.set $pz (f64.mul (local.get $kf) (local.get $dz)))
                          (local.set $fa (i32.add (global.get $SCR5) (i32.mul (local.get $a) (i32.const 24))))
                          (local.set $fb (i32.add (i32.add (global.get $SCR5) (i32.const 72)) (i32.mul (local.get $b) (i32.const 24))))
                          (f64.store offset=0 (local.get $fa)
                            (f64.add (f64.load offset=0 (local.get $fa)) (local.get $px)))
                          (f64.store offset=0 (local.get $fb)
                            (f64.sub (f64.load offset=0 (local.get $fb)) (local.get $px)))
                          (f64.store offset=8 (local.get $fa)
                            (f64.add (f64.load offset=8 (local.get $fa)) (local.get $py)))
                          (f64.store offset=8 (local.get $fb)
                            (f64.sub (f64.load offset=8 (local.get $fb)) (local.get $py)))
                          (f64.store offset=16 (local.get $fa)
                            (f64.add (f64.load offset=16 (local.get $fa)) (local.get $pz)))
                          (f64.store offset=16 (local.get $fb)
                            (f64.sub (f64.load offset=16 (local.get $fb)) (local.get $pz)))
                          (local.set $asum
                            (f64.add (local.get $asum)
                              (f64.add
                                (f64.add (f64.abs (local.get $px))
                                  (f64.abs (local.get $py)))
                                (f64.abs (local.get $pz))))))))
                    (local.set $b (i32.add (local.get $b) (i32.const 1)))
                    (br $bl)))
                (if (local.get $vecok)
                  (then
                    ;; d = (r_i[a] - r_j[b]) - shift on x and y, z without a shift; lane 0 is b = 1, lane 1 is b = 2
                    (local.set $ra (i32.add (global.get $R5)
                      (i32.mul (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $a)) (i32.const 24))))
                    (local.set $rb (i32.add (global.get $R5) (i32.mul (i32.mul (local.get $j) (i32.const 3)) (i32.const 24))))
                    (local.set $vdx
                      (f64x2.sub
                        (f64x2.sub (f64x2.splat (f64.load offset=0 (local.get $ra)))
                          (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=24 (local.get $rb))) (f64.load offset=48 (local.get $rb))))
                        (f64x2.splat (local.get $shx))))
                    (local.set $vdy
                      (f64x2.sub
                        (f64x2.sub (f64x2.splat (f64.load offset=8 (local.get $ra)))
                          (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=32 (local.get $rb))) (f64.load offset=56 (local.get $rb))))
                        (f64x2.splat (local.get $shy))))
                    (local.set $vdz
                      (f64x2.sub (f64x2.splat (f64.load offset=16 (local.get $ra)))
                        (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=40 (local.get $rb))) (f64.load offset=64 (local.get $rb)))))
                    (local.set $vr2
                      (f64x2.add
                        (f64x2.add (f64x2.mul (local.get $vdx) (local.get $vdx)) (f64x2.mul (local.get $vdy) (local.get $vdy)))
                        (f64x2.mul (local.get $vdz) (local.get $vdz))))
                    ;; a lane is in unless r2 >= rc2, the scalar test
                    (local.set $vin (v128.not (f64x2.ge (local.get $vr2) (f64x2.splat (local.get $rc2)))))
                    (if (v128.any_true (local.get $vin))
                      (then
                        (local.set $vinv (f64x2.div (f64x2.splat (f64.const 1.0)) (f64x2.sqrt (local.get $vr2))))
                        (local.set $vr (f64x2.mul (local.get $vr2) (local.get $vinv)))
                        (local.set $sa (i32.ne (local.get $a) (i32.const 0)))
                        (local.set $ve (f64x2.splat (f64.const 0.0)))
                        (local.set $vk (f64x2.splat (f64.const 0.0)))
                        ;; kind 1, COULOMB_SF, both lanes a hydrogen of j: the scalar e and k, a lane each
                        (if (i32.and (i32.shr_u (local.get $capm) (i32.or (i32.shl (local.get $sa) (i32.const 1)) (i32.const 1))) (i32.const 1))
                          (then
                            (local.set $vqq
                              (f64x2.splat
                                (f64.mul (f64.mul (local.get $coul) (select (local.get $ch1) (local.get $ch0) (local.get $sa)))
                                  (local.get $ch1))))
                            (local.set $ve
                              (f64x2.mul (local.get $vqq)
                                (f64x2.add
                                  (f64x2.sub (local.get $vinv) (f64x2.splat (local.get $irc)))
                                  (f64x2.div (f64x2.sub (local.get $vr) (f64x2.splat (local.get $rc))) (f64x2.splat (local.get $rc2))))))
                            (local.set $vk
                              (f64x2.mul (f64x2.mul (local.get $vqq) (local.get $vinv))
                                (f64x2.sub (f64x2.mul (local.get $vinv) (local.get $vinv))
                                  (f64x2.splat (local.get $irc2)))))))
                        ;; a lane that is out carries +0.0 for e and for k d: the sums below start at +0.0 and are
                        ;; never -0.0, so adding or subtracting +0.0 leaves every bit, and no branch is taken a lane
                        (local.set $ve (v128.and (local.get $ve) (local.get $vin)))
                        (local.set $vpx (v128.and (f64x2.mul (local.get $vk) (local.get $vdx)) (local.get $vin)))
                        (local.set $vpy (v128.and (f64x2.mul (local.get $vk) (local.get $vdy)) (local.get $vin)))
                        (local.set $vpz (v128.and (f64x2.mul (local.get $vk) (local.get $vdz)) (local.get $vin)))
                        (local.set $fa (i32.add (global.get $SCR5) (i32.mul (local.get $a) (i32.const 24))))
                        (local.set $u (f64.add (f64.add (local.get $u) (f64x2.extract_lane 0 (local.get $ve))) (f64x2.extract_lane 1 (local.get $ve))))
                        (if (i32.ne (local.get $kind) (i32.const 2))
                          (then
                            (local.set $ep (f64.add (f64.add (local.get $ep) (f64x2.extract_lane 0 (local.get $ve))) (f64x2.extract_lane 1 (local.get $ve))))
                            ;; lane 0, the site pair (a, 1), in its place in the order
                            (local.set $px (f64x2.extract_lane 0 (local.get $vpx)))
                            (local.set $py (f64x2.extract_lane 0 (local.get $vpy)))
                            (local.set $pz (f64x2.extract_lane 0 (local.get $vpz)))
                            (local.set $fb (i32.add (global.get $SCR5) (i32.const 96)))
                            (f64.store offset=0 (local.get $fa) (f64.add (f64.load offset=0 (local.get $fa)) (local.get $px)))
                            (f64.store offset=0 (local.get $fb) (f64.sub (f64.load offset=0 (local.get $fb)) (local.get $px)))
                            (f64.store offset=8 (local.get $fa) (f64.add (f64.load offset=8 (local.get $fa)) (local.get $py)))
                            (f64.store offset=8 (local.get $fb) (f64.sub (f64.load offset=8 (local.get $fb)) (local.get $py)))
                            (f64.store offset=16 (local.get $fa) (f64.add (f64.load offset=16 (local.get $fa)) (local.get $pz)))
                            (f64.store offset=16 (local.get $fb) (f64.sub (f64.load offset=16 (local.get $fb)) (local.get $pz)))
                            (local.set $asum
                              (f64.add (local.get $asum)
                                (f64.add (f64.add (f64.abs (local.get $px)) (f64.abs (local.get $py))) (f64.abs (local.get $pz)))))
                            ;; lane 1, the site pair (a, 2), in its place in the order
                            (local.set $px (f64x2.extract_lane 1 (local.get $vpx)))
                            (local.set $py (f64x2.extract_lane 1 (local.get $vpy)))
                            (local.set $pz (f64x2.extract_lane 1 (local.get $vpz)))
                            (local.set $fb (i32.add (global.get $SCR5) (i32.const 120)))
                            (f64.store offset=0 (local.get $fa) (f64.add (f64.load offset=0 (local.get $fa)) (local.get $px)))
                            (f64.store offset=0 (local.get $fb) (f64.sub (f64.load offset=0 (local.get $fb)) (local.get $px)))
                            (f64.store offset=8 (local.get $fa) (f64.add (f64.load offset=8 (local.get $fa)) (local.get $py)))
                            (f64.store offset=8 (local.get $fb) (f64.sub (f64.load offset=8 (local.get $fb)) (local.get $py)))
                            (f64.store offset=16 (local.get $fa) (f64.add (f64.load offset=16 (local.get $fa)) (local.get $pz)))
                            (f64.store offset=16 (local.get $fb) (f64.sub (f64.load offset=16 (local.get $fb)) (local.get $pz)))
                            (local.set $asum
                              (f64.add (local.get $asum)
                                (f64.add (f64.add (f64.abs (local.get $px)) (f64.abs (local.get $py))) (f64.abs (local.get $pz)))))))))))
                (local.set $a (i32.add (local.get $a) (i32.const 1)))
                (br $al)))
            ;; after the nine: an Out pair adds u to pe_out and nothing else; an In pair adds u to
            ;; pe_in; every accumulated pair adds fi to F5[3i + a], then fj to F5[3j + a], a ascending,
            ;; per axis, and counts one term on DEG5[i] and on DEG5[j]
            (if (i32.eq (local.get $kind) (i32.const 2))
              (then
                (local.set $pe_out (f64.add (local.get $pe_out) (local.get $u)))
                (br $next)))
            (if (i32.eq (local.get $kind) (i32.const 3))
              (then (local.set $pe_in (f64.add (local.get $pe_in) (local.get $u)))))
            (local.set $a (i32.const 0))
            (block $gd
              (loop $gl
                (br_if $gd (i32.ge_u (local.get $a) (i32.const 3)))
                (local.set $fa (i32.add (global.get $SCR5) (i32.mul (local.get $a) (i32.const 24))))
                (local.set $fb (i32.add (i32.add (global.get $SCR5) (i32.const 72)) (i32.mul (local.get $a) (i32.const 24))))
                (local.set $pf (i32.add (global.get $F5)
                  (i32.mul (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $a)) (i32.const 24))))
                ;; x and y as two lanes, each lane the scalar sum (Amendment 11 item 4)
                (v128.store offset=0 (local.get $pf)
                  (f64x2.add (v128.load offset=0 (local.get $pf)) (v128.load offset=0 (local.get $fa))))
                (f64.store offset=16 (local.get $pf)
                  (f64.add (f64.load offset=16 (local.get $pf)) (f64.load offset=16 (local.get $fa))))
                (local.set $pf (i32.add (global.get $F5)
                  (i32.mul (i32.add (i32.mul (local.get $j) (i32.const 3)) (local.get $a)) (i32.const 24))))
                ;; x and y as two lanes, each lane the scalar sum (Amendment 11 item 4)
                (v128.store offset=0 (local.get $pf)
                  (f64x2.add (v128.load offset=0 (local.get $pf)) (v128.load offset=0 (local.get $fb))))
                (f64.store offset=16 (local.get $pf)
                  (f64.add (f64.load offset=16 (local.get $pf)) (f64.load offset=16 (local.get $fb))))
                (local.set $a (i32.add (local.get $a) (i32.const 1)))
                (br $gl)))
            (local.set $deg (i32.add (global.get $DEG5) (i32.shl (local.get $i) (i32.const 2))))
            (i32.store (local.get $deg) (i32.add (i32.load (local.get $deg)) (i32.const 1)))
            (local.set $deg (i32.add (global.get $DEG5) (i32.shl (local.get $j) (i32.const 2))))
            (i32.store (local.get $deg) (i32.add (i32.load (local.get $deg)) (i32.const 1))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (local.set $lane (i32.xor (local.get $lane) (i32.const 1)))
          (br $jl)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $il)))
  ;; maxdeg5 = max(maxdeg5, the largest DEG5 entry), i32
  (local.set $big (i32.load offset=828 (global.get $HEAD0)))  ;; maxdeg5
  (local.set $m (i32.const 0))
  (block $xd
    (loop $xl
      (br_if $xd (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $deg (i32.load (i32.add (global.get $DEG5) (i32.shl (local.get $m) (i32.const 2)))))
      (if (i32.gt_s (local.get $deg) (local.get $big)) (then (local.set $big (local.get $deg))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $xl)))
  (i32.store offset=828 (global.get $HEAD0) (local.get $big))  ;; maxdeg5
  ;; THE WALLS. Per molecule: z = (((MASS[0] z0) + (MASS[1] z1)) + (MASS[2] z2)) / mt, the sum from its
  ;; first product; past the floor or the ceiling a spring of K_WALL (the WALL row) pushes the centre
  ;; of mass back, shared over the sites by mass
  (local.set $wrow (call $m_term (i32.const 3)))
  (local.set $kw (f64.load offset=16 (local.get $wrow)))
  (local.set $fl (f64.load offset=656 (global.get $HEAD0)))  ;; floor5
  (local.set $ce (f64.load offset=664 (global.get $HEAD0)))  ;; ceil5
  (local.set $mt (call $m_mt))
  (local.set $m (i32.const 0))
  (block $wd
    (loop $wl
      (br_if $wd (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $ra (i32.add (global.get $R5) (i32.mul (i32.mul (local.get $m) (i32.const 3)) (i32.const 24))))
      (local.set $z
        (f64.div
          (f64.add
            (f64.add (f64.mul (global.get $m_MO) (f64.load offset=16 (local.get $ra)))
              (f64.mul (global.get $m_MH) (f64.load offset=40 (local.get $ra))))
            (f64.mul (global.get $m_MH) (f64.load offset=64 (local.get $ra))))
          (local.get $mt)))
      (local.set $push (f64.const 0.0))
      (if (f64.lt (local.get $z) (local.get $fl))
        (then
          (local.set $ep
            (f64.add (local.get $ep)
              (f64.mul (f64.mul (f64.const 0.5) (local.get $kw))
                (f64.mul (f64.sub (local.get $fl) (local.get $z)) (f64.sub (local.get $fl) (local.get $z))))))
          (local.set $push (f64.mul (local.get $kw) (f64.sub (local.get $fl) (local.get $z)))))
        (else
          (if (f64.gt (local.get $z) (local.get $ce))
            (then
              (local.set $ep
                (f64.add (local.get $ep)
                  (f64.mul (f64.mul (f64.const 0.5) (local.get $kw))
                    (f64.mul (f64.sub (local.get $z) (local.get $ce)) (f64.sub (local.get $z) (local.get $ce))))))
              (local.set $push (f64.neg (f64.mul (local.get $kw) (f64.sub (local.get $z) (local.get $ce)))))))))
      ;; a nonzero push adds (push MASS[k]) / mt to each site's z force, k = 0 to 2
      (if (f64.ne (local.get $push) (f64.const 0.0))
        (then
          (local.set $k (i32.const 0))
          (block $pd
            (loop $pl
              (br_if $pd (i32.ge_u (local.get $k) (i32.const 3)))
              (local.set $pf (i32.add (global.get $F5)
                (i32.mul (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)) (i32.const 24))))
              (f64.store offset=16 (local.get $pf)
                (f64.add (f64.load offset=16 (local.get $pf))
                  (f64.div (f64.mul (local.get $push) (call $m_mass (local.get $k))) (local.get $mt))))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $pl)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $wl)))
  ;; framed, after the walls: work5 gains pe_in - pe_out; a dir-3 row when an In or Out pair was met;
  ;; cprev <- coarse for every molecule
  (if (local.get $framed)
    (then
      (f64.store offset=768 (global.get $HEAD0)
        (f64.add (f64.load offset=768 (global.get $HEAD0)) (f64.sub (local.get $pe_in) (local.get $pe_out))))  ;; work5
      (if (i32.gt_s (local.get $nio) (i32.const 0))
        (then
          (call $m_post (i64.load offset=672 (global.get $HEAD0)) (i32.const 3)  ;; steps5
            (f64.sub (local.get $pe_in) (local.get $pe_out)) (f64.convert_i32_s (local.get $nio)))))
      (local.set $m (i32.const 0))
      (block $cd
        (loop $cl
          (br_if $cd (i32.ge_u (local.get $m) (local.get $n)))
          (local.set $mi (call $m_mol (local.get $m)))
          (i32.store offset=4 (local.get $mi) (i32.load offset=0 (local.get $mi)))
          (local.set $m (i32.add (local.get $m) (i32.const 1)))
          (br $cl)))))
  (f64.store offset=752 (global.get $HEAD0) (local.get $ep))  ;; epot5
  (local.get $asum))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S5 section 3: energies, temperature, momentum

;; $m_ekin() -> f64: the kinetic energy of the sites' present velocities, kJ/mol (SPEC_S5 section 3;
;; record `ekin`, tip3p.rs:381): the sum over sites s ascending from 0.0 of
;; ((0.5 MASS[k]) dot(v_s, v_s)) / ACCEL, k = s mod 3. Reads n5, V5.
(func $m_ekin (result f64)
  (local $s i32) (local $ns i32) (local $p i32) (local $e f64)
  (local.set $ns (i32.mul (i32.load offset=640 (global.get $HEAD0)) (i32.const 3)))  ;; n5
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $s) (local.get $ns)))
      (local.set $p (i32.add (global.get $V5) (call $m_site (local.get $s))))
      (local.set $e
        (f64.add (local.get $e)
          (f64.div
            (f64.mul (f64.mul (f64.const 0.5) (call $m_mass (i32.rem_u (local.get $s) (i32.const 3))))
              (call $m_dot
                (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p)) (f64.load offset=16 (local.get $p))
                (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p)) (f64.load offset=16 (local.get $p))))
            (global.get $m_ACCEL))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l)))
  (local.get $e))

;; $m_temp() -> f64 (export "m_temp"): the temperature of the rigid molecules, kelvin, six degrees of
;; freedom each (SPEC_S5 section 3; record `temperature`): (2.0 ekin) / ((K_B 6.0) f64(n)), ekin the
;; live $m_ekin. 0.0 with no scene (Amendment 1 item 7). Reads n5, V5.
(func $m_temp (export "m_temp") (result f64)
  (local $n i32)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (if (i32.eqz (local.get $n)) (then (return (f64.const 0.0))))
  (f64.div (f64.mul (f64.const 2.0) (call $m_ekin))
    (f64.mul (f64.mul (global.get $m_KB) (f64.const 6.0)) (f64.convert_i32_u (local.get $n)))))

;; $m_ekmean() -> f64: the kinetic energy of the velocity averaged over the half steps either side,
;; kJ/mol (SPEC_S5 section 3 and Amendment 1 item 3; the record's `kinetic` closure, tests/tip3p.rs:15):
;; the sum over sites s ascending from 0.0 of ((0.5 MASS[k]) ((sx + sy) + sz)) / ACCEL, with
;; sx = ((vb_x + v_x) / 2.0) ((vb_x + v_x) / 2.0) and its like, vb from VB5. Reads n5, V5, VB5.
(func $m_ekmean (result f64)
  (local $s i32) (local $ns i32) (local $p i32) (local $pb i32) (local $e f64)
  (local $hx f64) (local $hy f64) (local $hz f64)
  (local.set $ns (i32.mul (i32.load offset=640 (global.get $HEAD0)) (i32.const 3)))  ;; n5
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $s) (local.get $ns)))
      (local.set $p (i32.add (global.get $V5) (call $m_site (local.get $s))))
      (local.set $pb (i32.add (global.get $VB5) (call $m_site (local.get $s))))
      (local.set $hx (f64.div (f64.add (f64.load offset=0 (local.get $pb)) (f64.load offset=0 (local.get $p))) (f64.const 2.0)))
      (local.set $hy (f64.div (f64.add (f64.load offset=8 (local.get $pb)) (f64.load offset=8 (local.get $p))) (f64.const 2.0)))
      (local.set $hz (f64.div (f64.add (f64.load offset=16 (local.get $pb)) (f64.load offset=16 (local.get $p))) (f64.const 2.0)))
      (local.set $e
        (f64.add (local.get $e)
          (f64.div
            (f64.mul (f64.mul (f64.const 0.5) (call $m_mass (i32.rem_u (local.get $s) (i32.const 3))))
              (f64.add
                (f64.add (f64.mul (local.get $hx) (local.get $hx)) (f64.mul (local.get $hy) (local.get $hy)))
                (f64.mul (local.get $hz) (local.get $hz))))
            (global.get $m_ACCEL))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l)))
  (local.get $e))

;; $m_pax(ax) -> f64: one axis of the total momentum, the sum over sites s ascending from 0.0 of
;; MASS[k] v_s, amu angstrom per picosecond (SPEC_S5 sections 3 step 6 and 4).
;;   ax: the axis' byte offset in a site record, 0 (x), 8 (y) or 16 (z). Reads n5, V5.
(func $m_pax (param $ax i32) (result f64)
  (local $s i32) (local $ns i32) (local $p f64)
  (local.set $ns (i32.mul (i32.load offset=640 (global.get $HEAD0)) (i32.const 3)))  ;; n5
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $s) (local.get $ns)))
      (local.set $p
        (f64.add (local.get $p)
          (f64.mul (call $m_mass (i32.rem_u (local.get $s) (i32.const 3)))
            (f64.load (i32.add (i32.add (global.get $V5) (call $m_site (local.get $s))) (local.get $ax))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l)))
  (local.get $p))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S5 section 5: the frame, the refresh and the close

;; $m_in(px, py, pz) -> i32: 1 iff the point is inside the frame's box (SPEC_S5 section 5): dx =
;; p_x - fcx reduced by the box, dy likewise, dz = p_z - fcz (z is not periodic); |dx| <= half,
;; |dy| <= half and |dz| <= half. Reads side5, fcx, fcy, fcz, fhalf.
(func $m_in (param $px f64) (param $py f64) (param $pz f64) (result i32)
  (local $h f64) (local $dx f64) (local $dy f64) (local $dz f64)
  (local.set $h (f64.load offset=720 (global.get $HEAD0)))  ;; fhalf
  (local.set $dx (call $m_image (f64.sub (local.get $px) (f64.load offset=696 (global.get $HEAD0)))))  ;; fcx
  (local.set $dy (call $m_image (f64.sub (local.get $py) (f64.load offset=704 (global.get $HEAD0)))))  ;; fcy
  (local.set $dz (f64.sub (local.get $pz) (f64.load offset=712 (global.get $HEAD0))))  ;; fcz
  (i32.and
    (i32.and (f64.le (f64.abs (local.get $dx)) (local.get $h)) (f64.le (f64.abs (local.get $dy)) (local.get $h)))
    (f64.le (f64.abs (local.get $dz)) (local.get $h))))

;; $m_refresh: hand elements up and down at a framed step's start, before the kick (SPEC_S5 section 5;
;; referee `Mirror`). ins[m] = the sites of m inside the frame (mode 1). For m ascending, not done, its
;; composite ([m], or every molecule of its group ascending), all marked done: 0 < ins_c < 3 g counts a
;; refusal; COARSEN iff no site is inside, it is fine and it is an element: each site's velocity
;; relative to the element's centre-of-mass velocity goes to the bank RELV5 and the site takes the
;; centre's velocity; REFINE iff a site is inside and it is coarse: the bank returns, RELV5 <- 0.0.
;; One ledger row closes the refresh when any molecule moved.
;; Reads n5, steps5, ekin5, epot5, R5, frame fields. Writes MOL5 (ins, done, coarse), V5, RELV5,
;; refusals5, ekin5, work5, trans5, one ledger row.
;; Must not break: P and mt_c summed from 0.0 over the members' sites, molecule then site ascending;
;; before = ekin5 + epot5 read before any change; de = (ekin5 + epot5) - before with ekin5 recomputed.
(func $m_refresh
  (local $n i32) (local $m i32) (local $mm i32) (local $k i32) (local $c i32) (local $mp i32)
  (local $p i32) (local $pv i32) (local $pr i32) (local $cnt i32) (local $insc i32) (local $want i32)
  (local $coarse_c i32) (local $g i32) (local $tc i32) (local $tf i32) (local $dir i32)
  (local $before f64) (local $de f64) (local $mk f64) (local $mtc f64)
  (local $px f64) (local $py f64) (local $pz f64) (local $vcx f64) (local $vcy f64) (local $vcz f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  ;; ins[m]: the number of k in 0 to 2 with site 3m + k inside; done <- 0
  (block $id
    (loop $il
      (br_if $id (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $c (i32.const 0))
      (local.set $k (i32.const 0))
      (block $kd
        (loop $kl
          (br_if $kd (i32.ge_u (local.get $k) (i32.const 3)))
          (local.set $p (i32.add (global.get $R5)
            (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
          (if (call $m_in (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p))
                (f64.load offset=16 (local.get $p)))
            (then (local.set $c (i32.add (local.get $c) (i32.const 1)))))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $kl)))
      (local.set $mp (call $m_mol (local.get $m)))
      (i32.store offset=12 (local.get $mp) (local.get $c))  ;; ins
      (i32.store offset=28 (local.get $mp) (i32.const 0))  ;; done
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $il)))
  (local.set $before
    (f64.add (f64.load offset=760 (global.get $HEAD0)) (f64.load offset=752 (global.get $HEAD0))))  ;; ekin5, epot5
  ;; one pass: the composite whose lowest member is m, when m is not done
  (local.set $m (i32.const 0))
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
      (if (i32.eqz (i32.load offset=28 (call $m_mol (local.get $m))))  ;; done
        (then
          ;; the members mm >= m: count, ins summed, all done
          (local.set $g (i32.load offset=8 (call $m_mol (local.get $m))))  ;; grp
          (local.set $cnt (i32.const 0))
          (local.set $insc (i32.const 0))
          (local.set $mm (local.get $m))
          (block $cd
            (loop $cl
              (br_if $cd (i32.ge_u (local.get $mm) (local.get $n)))
              (if (call $m_member (local.get $m) (local.get $mm))
                (then
                  (local.set $mp (call $m_mol (local.get $mm)))
                  (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))
                  (local.set $insc (i32.add (local.get $insc) (i32.load offset=12 (local.get $mp))))
                  (i32.store offset=28 (local.get $mp) (i32.const 1))))
              (local.set $mm (i32.add (local.get $mm) (i32.const 1)))
              (br $cl)))
          ;; the face cuts the composite: a refusal (a composite is handed up whole or not at all)
          (if (i32.and (i32.gt_s (local.get $insc) (i32.const 0))
                (i32.lt_s (local.get $insc) (i32.mul (local.get $cnt) (i32.const 3))))
            (then
              (i32.store offset=808 (global.get $HEAD0)
                (i32.add (i32.load offset=808 (global.get $HEAD0)) (i32.const 1)))))  ;; refusals5
          (local.set $want (i32.gt_s (local.get $insc) (i32.const 0)))
          (local.set $coarse_c (i32.load offset=0 (call $m_mol (local.get $m))))
          (if (i32.and (i32.and (i32.eqz (local.get $want)) (i32.eqz (local.get $coarse_c)))
                (i32.ge_s (local.get $g) (i32.const 0)))
            (then
              ;; COARSEN. P = P + (MASS[k] v_s) and mt_c = mt_c + MASS[k] from 0.0 over the members'
              ;; sites; vc = P / mt_c
              (local.set $px (f64.const 0.0))
              (local.set $py (f64.const 0.0))
              (local.set $pz (f64.const 0.0))
              (local.set $mtc (f64.const 0.0))
              (local.set $mm (local.get $m))
              (block $sd
                (loop $sl
                  (br_if $sd (i32.ge_u (local.get $mm) (local.get $n)))
                  (if (call $m_member (local.get $m) (local.get $mm))
                    (then
                      (local.set $k (i32.const 0))
                      (block $kd2
                        (loop $kl2
                          (br_if $kd2 (i32.ge_u (local.get $k) (i32.const 3)))
                          (local.set $pv (i32.add (global.get $V5)
                            (call $m_site (i32.add (i32.mul (local.get $mm) (i32.const 3)) (local.get $k)))))
                          (local.set $mk (call $m_mass (local.get $k)))
                          (local.set $px (f64.add (local.get $px) (f64.mul (local.get $mk) (f64.load offset=0 (local.get $pv)))))
                          (local.set $py (f64.add (local.get $py) (f64.mul (local.get $mk) (f64.load offset=8 (local.get $pv)))))
                          (local.set $pz (f64.add (local.get $pz) (f64.mul (local.get $mk) (f64.load offset=16 (local.get $pv)))))
                          (local.set $mtc (f64.add (local.get $mtc) (local.get $mk)))
                          (local.set $k (i32.add (local.get $k) (i32.const 1)))
                          (br $kl2)))))
                  (local.set $mm (i32.add (local.get $mm) (i32.const 1)))
                  (br $sl)))
              (local.set $vcx (f64.div (local.get $px) (local.get $mtc)))
              (local.set $vcy (f64.div (local.get $py) (local.get $mtc)))
              (local.set $vcz (f64.div (local.get $pz) (local.get $mtc)))
              ;; each member site: RELV = v - vc, then v = vc; the member turns coarse
              (local.set $mm (local.get $m))
              (block $td
                (loop $tl
                  (br_if $td (i32.ge_u (local.get $mm) (local.get $n)))
                  (if (call $m_member (local.get $m) (local.get $mm))
                    (then
                      (local.set $k (i32.const 0))
                      (block $kd3
                        (loop $kl3
                          (br_if $kd3 (i32.ge_u (local.get $k) (i32.const 3)))
                          (local.set $c (call $m_site (i32.add (i32.mul (local.get $mm) (i32.const 3)) (local.get $k))))
                          (local.set $pv (i32.add (global.get $V5) (local.get $c)))
                          (local.set $pr (i32.add (global.get $RELV5) (local.get $c)))
                          (f64.store offset=0 (local.get $pr) (f64.sub (f64.load offset=0 (local.get $pv)) (local.get $vcx)))
                          (f64.store offset=8 (local.get $pr) (f64.sub (f64.load offset=8 (local.get $pv)) (local.get $vcy)))
                          (f64.store offset=16 (local.get $pr) (f64.sub (f64.load offset=16 (local.get $pv)) (local.get $vcz)))
                          (f64.store offset=0 (local.get $pv) (local.get $vcx))
                          (f64.store offset=8 (local.get $pv) (local.get $vcy))
                          (f64.store offset=16 (local.get $pv) (local.get $vcz))
                          (local.set $k (i32.add (local.get $k) (i32.const 1)))
                          (br $kl3)))
                      (i32.store offset=0 (call $m_mol (local.get $mm)) (i32.const 1))))  ;; coarse
                  (local.set $mm (i32.add (local.get $mm) (i32.const 1)))
                  (br $tl)))
              (local.set $tc (i32.add (local.get $tc) (local.get $cnt)))))
          (if (i32.and (local.get $want) (i32.ne (local.get $coarse_c) (i32.const 0)))
            (then
              ;; REFINE. each member site: v = v + RELV, RELV <- 0.0; the member turns fine
              (local.set $mm (local.get $m))
              (block $rd
                (loop $rl
                  (br_if $rd (i32.ge_u (local.get $mm) (local.get $n)))
                  (if (call $m_member (local.get $m) (local.get $mm))
                    (then
                      (local.set $k (i32.const 0))
                      (block $kd4
                        (loop $kl4
                          (br_if $kd4 (i32.ge_u (local.get $k) (i32.const 3)))
                          (local.set $c (call $m_site (i32.add (i32.mul (local.get $mm) (i32.const 3)) (local.get $k))))
                          (local.set $pv (i32.add (global.get $V5) (local.get $c)))
                          (local.set $pr (i32.add (global.get $RELV5) (local.get $c)))
                          (f64.store offset=0 (local.get $pv) (f64.add (f64.load offset=0 (local.get $pv)) (f64.load offset=0 (local.get $pr))))
                          (f64.store offset=8 (local.get $pv) (f64.add (f64.load offset=8 (local.get $pv)) (f64.load offset=8 (local.get $pr))))
                          (f64.store offset=16 (local.get $pv) (f64.add (f64.load offset=16 (local.get $pv)) (f64.load offset=16 (local.get $pr))))
                          (f64.store offset=0 (local.get $pr) (f64.const 0.0))
                          (f64.store offset=8 (local.get $pr) (f64.const 0.0))
                          (f64.store offset=16 (local.get $pr) (f64.const 0.0))
                          (local.set $k (i32.add (local.get $k) (i32.const 1)))
                          (br $kl4)))
                      (i32.store offset=0 (call $m_mol (local.get $mm)) (i32.const 0))))  ;; coarse
                  (local.set $mm (i32.add (local.get $mm) (i32.const 1)))
                  (br $rl)))
              (local.set $tf (i32.add (local.get $tf) (local.get $cnt)))))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $ml)))
  ;; the ledger: ekin5 recomputed; de = (ekin5 + epot5) - before goes to work5; trans5 + (tc + tf);
  ;; one row, dir 1 if no refine, 2 if no coarsen, else 4
  (if (i32.gt_s (i32.add (local.get $tc) (local.get $tf)) (i32.const 0))
    (then
      (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))  ;; ekin5
      (local.set $de
        (f64.sub
          (f64.add (f64.load offset=760 (global.get $HEAD0)) (f64.load offset=752 (global.get $HEAD0)))  ;; ekin5, epot5
          (local.get $before)))
      (f64.store offset=768 (global.get $HEAD0)
        (f64.add (f64.load offset=768 (global.get $HEAD0)) (local.get $de)))  ;; work5
      (i64.store offset=800 (global.get $HEAD0)
        (i64.add (i64.load offset=800 (global.get $HEAD0))
          (i64.extend_i32_u (i32.add (local.get $tc) (local.get $tf)))))  ;; trans5
      (local.set $dir (i32.const 4))
      (if (i32.eqz (local.get $tc)) (then (local.set $dir (i32.const 2))))
      (if (i32.eqz (local.get $tf)) (then (local.set $dir (i32.const 1))))
      (call $m_post (i64.load offset=672 (global.get $HEAD0)) (local.get $dir) (local.get $de)  ;; steps5
        (f64.convert_i32_s (i32.add (local.get $tc) (local.get $tf)))))))

;; $m_close: one boundary, after a frame's FSUB5 = 8 steps (SPEC_S5 section 5; referee `Mirror`).
;; closes5 + 1. 1. Cells: each molecule's cell from its oxygen, E = L / 3.0 a side, 3 x 3 x 4 cells;
;; dwell counts the closes in the same cell, to 255. 2. Deaths, cells ascending, fine elements only: an
;; element dies when a member left its cell or the cell's population changed. 3. Births, cells
;; ascending: at least GMIN5 = 2 molecules in the cell, every one with dwell >= DWELL5 = 3 and in no
;; element; a birth with the frame's face cutting it counts in across5 (ins from the last refresh).
;; Reads n5, side5, floor5, framed5, R5, MOL5. Writes MOL5 (cell, dwell, grp), ELEM5, live5, across5,
;; closes5.
(func $m_close
  (local $n i32) (local $m i32) (local $c i32) (local $ix i32) (local $iy i32) (local $iz i32)
  (local $p i32) (local $mp i32) (local $ep i32) (local $cnt i32) (local $mem i32) (local $bad i32)
  (local $co i32) (local $ok i32) (local $ins i32)
  (local $L f64) (local $E f64) (local $ux f64) (local $uy f64) (local $fl f64)
  (i64.store offset=680 (global.get $HEAD0)
    (i64.add (i64.load offset=680 (global.get $HEAD0)) (i64.const 1)))  ;; closes5
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $L (f64.load offset=648 (global.get $HEAD0)))  ;; side5
  (local.set $fl (f64.load offset=656 (global.get $HEAD0)))  ;; floor5
  (local.set $E (f64.div (local.get $L) (f64.const 3.0)))
  ;; 1. one pass: molecule m's cell from its oxygen o. ux = o_x - (L floor(o_x / L)), uy likewise;
  ;; ix = clamp(trunc(ux / E), 0, 2), iy likewise; iz = clamp(trunc(floor((o_z - floor5) / E)), 0, 3);
  ;; c = (iz 3 + iy) 3 + ix
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $p (i32.add (global.get $R5) (call $m_site (i32.mul (local.get $m) (i32.const 3)))))
      (local.set $ux
        (f64.sub (f64.load offset=0 (local.get $p))
          (f64.mul (local.get $L) (f64.floor (f64.div (f64.load offset=0 (local.get $p)) (local.get $L))))))
      (local.set $uy
        (f64.sub (f64.load offset=8 (local.get $p))
          (f64.mul (local.get $L) (f64.floor (f64.div (f64.load offset=8 (local.get $p)) (local.get $L))))))
      (local.set $ix (i32.trunc_f64_s (f64.div (local.get $ux) (local.get $E))))
      (if (i32.lt_s (local.get $ix) (i32.const 0)) (then (local.set $ix (i32.const 0))))
      (if (i32.gt_s (local.get $ix) (i32.const 2)) (then (local.set $ix (i32.const 2))))
      (local.set $iy (i32.trunc_f64_s (f64.div (local.get $uy) (local.get $E))))
      (if (i32.lt_s (local.get $iy) (i32.const 0)) (then (local.set $iy (i32.const 0))))
      (if (i32.gt_s (local.get $iy) (i32.const 2)) (then (local.set $iy (i32.const 2))))
      (local.set $iz
        (i32.trunc_f64_s
          (f64.floor (f64.div (f64.sub (f64.load offset=16 (local.get $p)) (local.get $fl)) (local.get $E)))))
      (if (i32.lt_s (local.get $iz) (i32.const 0)) (then (local.set $iz (i32.const 0))))
      (if (i32.gt_s (local.get $iz) (i32.const 3)) (then (local.set $iz (i32.const 3))))
      (local.set $c
        (i32.add
          (i32.mul (i32.add (i32.mul (local.get $iz) (i32.const 3)) (local.get $iy)) (i32.const 3))
          (local.get $ix)))
      ;; the same cell: dwell + 1 to 255; a new one: dwell 1
      (local.set $mp (call $m_mol (local.get $m)))
      (if (i32.eq (local.get $c) (i32.load offset=16 (local.get $mp)))  ;; cell
        (then
          (if (i32.lt_s (i32.load offset=20 (local.get $mp)) (i32.const 255))
            (then
              (i32.store offset=20 (local.get $mp) (i32.add (i32.load offset=20 (local.get $mp)) (i32.const 1))))))  ;; dwell
        (else (i32.store offset=20 (local.get $mp) (i32.const 1))))  ;; dwell
      (i32.store offset=16 (local.get $mp) (local.get $c))  ;; cell
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $ml)))
  ;; 2. one pass: the death test of cell c's element, when alive and fine
  (local.set $c (i32.const 0))
  (block $dd
    (loop $dl
      (br_if $dd (i32.ge_u (local.get $c) (i32.const 36)))
      (local.set $ep (call $m_elem (local.get $c)))
      (if (i32.load offset=0 (local.get $ep))  ;; alive
        (then
          ;; members (grp = c): how many, any outside the cell, any coarse; the cell's population
          (local.set $mem (i32.const 0))
          (local.set $cnt (i32.const 0))
          (local.set $bad (i32.const 0))
          (local.set $co (i32.const 0))
          (local.set $m (i32.const 0))
          (block $ed
            (loop $el
              (br_if $ed (i32.ge_u (local.get $m) (local.get $n)))
              (local.set $mp (call $m_mol (local.get $m)))
              (if (i32.eq (i32.load offset=8 (local.get $mp)) (local.get $c))  ;; grp
                (then
                  (local.set $mem (i32.add (local.get $mem) (i32.const 1)))
                  (if (i32.ne (i32.load offset=16 (local.get $mp)) (local.get $c))  ;; cell
                    (then (local.set $bad (i32.const 1))))
                  (local.set $co (i32.or (local.get $co) (i32.load offset=0 (local.get $mp))))))  ;; coarse
              (if (i32.eq (i32.load offset=16 (local.get $mp)) (local.get $c))  ;; cell
                (then (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))))
              (local.set $m (i32.add (local.get $m) (i32.const 1)))
              (br $el)))
          ;; a coarse element's membership is frozen; a fine one dies when the test fails
          (if (i32.and (i32.eqz (local.get $co))
                (i32.or (local.get $bad) (i32.ne (local.get $cnt) (local.get $mem))))
            (then
              (i32.store offset=0 (local.get $ep) (i32.const 0))  ;; alive
              (local.set $m (i32.const 0))
              (block $gd
                (loop $gl
                  (br_if $gd (i32.ge_u (local.get $m) (local.get $n)))
                  (local.set $mp (call $m_mol (local.get $m)))
                  (if (i32.eq (i32.load offset=8 (local.get $mp)) (local.get $c))
                    (then (i32.store offset=8 (local.get $mp) (i32.const -1))))  ;; grp
                  (local.set $m (i32.add (local.get $m) (i32.const 1)))
                  (br $gl)))
              (i32.store offset=820 (global.get $HEAD0)
                (i32.sub (i32.load offset=820 (global.get $HEAD0)) (i32.const 1)))))))  ;; live5
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $dl)))
  ;; 3. one pass: the birth test of cell c, when no element is alive there
  (local.set $c (i32.const 0))
  (block $bd
    (loop $bl
      (br_if $bd (i32.ge_u (local.get $c) (i32.const 36)))
      (local.set $ep (call $m_elem (local.get $c)))
      (if (i32.eqz (i32.load offset=0 (local.get $ep)))  ;; alive
        (then
          ;; the molecules in the cell: how many, all with dwell >= 3 and no element, their ins
          (local.set $cnt (i32.const 0))
          (local.set $ok (i32.const 1))
          (local.set $ins (i32.const 0))
          (local.set $m (i32.const 0))
          (block $fd
            (loop $fl2
              (br_if $fd (i32.ge_u (local.get $m) (local.get $n)))
              (local.set $mp (call $m_mol (local.get $m)))
              (if (i32.eq (i32.load offset=16 (local.get $mp)) (local.get $c))  ;; cell
                (then
                  (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))
                  (if (i32.or (i32.lt_s (i32.load offset=20 (local.get $mp)) (i32.const 3))  ;; dwell
                        (i32.ne (i32.load offset=8 (local.get $mp)) (i32.const -1)))  ;; grp
                    (then (local.set $ok (i32.const 0))))
                  (local.set $ins (i32.add (local.get $ins) (i32.load offset=12 (local.get $mp))))))  ;; ins
              (local.set $m (i32.add (local.get $m) (i32.const 1)))
              (br $fl2)))
          (if (i32.and (local.get $ok) (i32.ge_s (local.get $cnt) (i32.const 2)))
            (then
              (i32.store offset=0 (local.get $ep) (i32.const 1))  ;; alive
              (i32.store offset=4 (local.get $ep) (local.get $cnt))  ;; count
              (local.set $m (i32.const 0))
              (block $hd
                (loop $hl
                  (br_if $hd (i32.ge_u (local.get $m) (local.get $n)))
                  (local.set $mp (call $m_mol (local.get $m)))
                  (if (i32.eq (i32.load offset=16 (local.get $mp)) (local.get $c))
                    (then (i32.store offset=8 (local.get $mp) (local.get $c))))  ;; grp
                  (local.set $m (i32.add (local.get $m) (i32.const 1)))
                  (br $hl)))
              (i32.store offset=820 (global.get $HEAD0)
                (i32.add (i32.load offset=820 (global.get $HEAD0)) (i32.const 1)))  ;; live5
              ;; born across the frame's face: born fine and whole, counted
              (if (i32.and (i32.load offset=688 (global.get $HEAD0))  ;; framed5
                    (i32.and (i32.gt_s (local.get $ins) (i32.const 0))
                      (i32.lt_s (local.get $ins) (i32.mul (local.get $cnt) (i32.const 3)))))
                (then
                  (i32.store offset=816 (global.get $HEAD0)
                    (i32.add (i32.load offset=816 (global.get $HEAD0)) (i32.const 1)))))))))  ;; across5
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $bl))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S5 section 3: the step

;; $m_kick_elem(m, dt): kick the coarse element whose lowest member is m as one object (SPEC_S5
;; section 3, step 2): F = F + (f_s + 0.0) and mt_c = mt_c + MASS[k] from 0.0, members ascending,
;; sites ascending; a = ACCEL / mt_c; dv = (F a) dt per axis; every member site v = v + dv.
;;   m: the lowest member. dt: the step, ps. Reads F5, MOL5. Writes V5 of the members.
(func $m_kick_elem (param $m i32) (param $dt f64)
  (local $n i32) (local $mm i32) (local $k i32) (local $pf i32) (local $pv i32)
  (local $fx f64) (local $fy f64) (local $fz f64) (local $mtc f64) (local $a f64)
  (local $dvx f64) (local $dvy f64) (local $dvz f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  ;; one pass: member mm's three sites into F and mt_c
  (local.set $mm (local.get $m))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $mm) (local.get $n)))
      (if (call $m_member (local.get $m) (local.get $mm))
        (then
          (local.set $k (i32.const 0))
          (block $kd
            (loop $kl
              (br_if $kd (i32.ge_u (local.get $k) (i32.const 3)))
              (local.set $pf (i32.add (global.get $F5)
                (call $m_site (i32.add (i32.mul (local.get $mm) (i32.const 3)) (local.get $k)))))
              (local.set $fx (f64.add (local.get $fx) (f64.add (f64.load offset=0 (local.get $pf)) (f64.const 0.0))))
              (local.set $fy (f64.add (local.get $fy) (f64.add (f64.load offset=8 (local.get $pf)) (f64.const 0.0))))
              (local.set $fz (f64.add (local.get $fz) (f64.add (f64.load offset=16 (local.get $pf)) (f64.const 0.0))))
              (local.set $mtc (f64.add (local.get $mtc) (call $m_mass (local.get $k))))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $kl)))))
      (local.set $mm (i32.add (local.get $mm) (i32.const 1)))
      (br $sl)))
  (local.set $a (f64.div (global.get $m_ACCEL) (local.get $mtc)))
  (local.set $dvx (f64.mul (f64.mul (local.get $fx) (local.get $a)) (local.get $dt)))
  (local.set $dvy (f64.mul (f64.mul (local.get $fy) (local.get $a)) (local.get $dt)))
  (local.set $dvz (f64.mul (f64.mul (local.get $fz) (local.get $a)) (local.get $dt)))
  ;; one pass: member mm's three sites take dv
  (local.set $mm (local.get $m))
  (block $td
    (loop $tl
      (br_if $td (i32.ge_u (local.get $mm) (local.get $n)))
      (if (call $m_member (local.get $m) (local.get $mm))
        (then
          (local.set $k (i32.const 0))
          (block $kd2
            (loop $kl2
              (br_if $kd2 (i32.ge_u (local.get $k) (i32.const 3)))
              (local.set $pv (i32.add (global.get $V5)
                (call $m_site (i32.add (i32.mul (local.get $mm) (i32.const 3)) (local.get $k)))))
              (f64.store offset=0 (local.get $pv) (f64.add (f64.load offset=0 (local.get $pv)) (local.get $dvx)))
              (f64.store offset=8 (local.get $pv) (f64.add (f64.load offset=8 (local.get $pv)) (local.get $dvy)))
              (f64.store offset=16 (local.get $pv) (f64.add (f64.load offset=16 (local.get $pv)) (local.get $dvz)))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $kl2)))))
      (local.set $mm (i32.add (local.get $mm) (i32.const 1)))
      (br $tl))))

;; $m_step(dt): one leapfrog step with SHAKE, with the frame (SPEC_S5 section 3, `$m_step`; record
;; `step`, tip3p.rs:397).
;;   dt: the step, ps.
;; 1. framed: the refresh; VB5 <- V5; kb5 <- ekin. 2. THE KICK: a fine site v = v + ((f a) dt),
;; a = ACCEL / MASS[k]; a coarse element as one object. 3. THE TRAVEL: per molecule the old sites held
;; in locals, p = old + (v dt) in R5, SHAKE, v = (p - old) / dt; bsum_step. 4. steps5 + 1, the forces,
;; asum5, ekin5, ekmean5, etest5, elf5, bsum5, wander5. 5. the bath. 6. the momentum peak.
;; Reads and writes the S5 state. Must not break: the order above; old positions held in locals
;; across the SHAKE; the forces after steps5 + 1.
(func $m_step (param $dt f64)
  (local $two i32)
  (local $n i32) (local $m i32) (local $k i32) (local $s i32) (local $p i32) (local $pv i32) (local $pf i32)
  (local $ns i32)
  (local $a f64) (local $bsum f64) (local $asum f64) (local $t f64) (local $lam f64)
  (local $qx f64) (local $qy f64) (local $qz f64)
  (local $q0x f64) (local $q0y f64) (local $q0z f64)
  (local $q1x f64) (local $q1y f64) (local $q1z f64)
  (local $q2x f64) (local $q2y f64) (local $q2z f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  ;; 1. the refresh when framed; VB5 <- V5 (72 n bytes, bit for bit); kb5 <- ekin; bsum_step from 0.0
  (if (i32.load offset=688 (global.get $HEAD0))  ;; framed5
    (then (call $m_refresh)))
  (call $m_copy (global.get $VB5) (global.get $V5) (i32.mul (local.get $n) (i32.const 72)))
  (f64.store offset=832 (global.get $HEAD0) (call $m_ekin))  ;; kb5
  ;; 2. THE KICK. one pass: molecule m, fine (its three sites) or the lowest member of a coarse element
  (block $kd
    (loop $kl
      (br_if $kd (i32.ge_u (local.get $m) (local.get $n)))
      (if (i32.eqz (i32.load offset=0 (call $m_mol (local.get $m))))  ;; coarse
        (then
          (local.set $k (i32.const 0))
          (block $fd
            (loop $fl
              (br_if $fd (i32.ge_u (local.get $k) (i32.const 3)))
              (local.set $s (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k))))
              (local.set $pv (i32.add (global.get $V5) (local.get $s)))
              (local.set $pf (i32.add (global.get $F5) (local.get $s)))
              (local.set $a (f64.div (global.get $m_ACCEL) (call $m_mass (local.get $k))))
              (f64.store offset=0 (local.get $pv)
                (f64.add (f64.load offset=0 (local.get $pv))
                  (f64.mul (f64.mul (f64.load offset=0 (local.get $pf)) (local.get $a)) (local.get $dt))))
              (f64.store offset=8 (local.get $pv)
                (f64.add (f64.load offset=8 (local.get $pv))
                  (f64.mul (f64.mul (f64.load offset=8 (local.get $pf)) (local.get $a)) (local.get $dt))))
              (f64.store offset=16 (local.get $pv)
                (f64.add (f64.load offset=16 (local.get $pv))
                  (f64.mul (f64.mul (f64.load offset=16 (local.get $pf)) (local.get $a)) (local.get $dt))))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $fl))))
        (else
          (if (call $m_lowest (local.get $m))
            (then (call $m_kick_elem (local.get $m) (local.get $dt))))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $kl)))
  ;; 3. THE TRAVEL. one pass: molecule m's old sites held in locals q0x to q2z; p = old + (v dt) per
  ;; site and axis, written into R5; SHAKE against the old; v = (p - old) / dt; bsum_step gains
  ;; MASS[k] ((|p_x| + |p_y|) + |p_z|) per site
  (local.set $m (i32.const 0))
  (block $dd
    (loop $dl
      (br_if $dd (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $p (i32.add (global.get $R5) (call $m_site (i32.mul (local.get $m) (i32.const 3)))))
      (local.set $pv (i32.add (global.get $V5) (call $m_site (i32.mul (local.get $m) (i32.const 3)))))
      ;; a pair m, m + 1 travels in lockstep (Amendment 9 item 1); a last odd molecule travels alone
      (local.set $two (i32.lt_u (i32.add (local.get $m) (i32.const 1)) (local.get $n)))
      (if (local.get $two)
        (then (call $m_travel2 (local.get $p) (local.get $pv) (local.get $dt)))
        (else
          (local.set $q0x (f64.load offset=0 (local.get $p)))
          (local.set $q0y (f64.load offset=8 (local.get $p)))
          (local.set $q0z (f64.load offset=16 (local.get $p)))
          (local.set $q1x (f64.load offset=24 (local.get $p)))
          (local.set $q1y (f64.load offset=32 (local.get $p)))
          (local.set $q1z (f64.load offset=40 (local.get $p)))
          (local.set $q2x (f64.load offset=48 (local.get $p)))
          (local.set $q2y (f64.load offset=56 (local.get $p)))
          (local.set $q2z (f64.load offset=64 (local.get $p)))
          (f64.store offset=0 (local.get $p) (f64.add (local.get $q0x) (f64.mul (f64.load offset=0 (local.get $pv)) (local.get $dt))))
          (f64.store offset=8 (local.get $p) (f64.add (local.get $q0y) (f64.mul (f64.load offset=8 (local.get $pv)) (local.get $dt))))
          (f64.store offset=16 (local.get $p) (f64.add (local.get $q0z) (f64.mul (f64.load offset=16 (local.get $pv)) (local.get $dt))))
          (f64.store offset=24 (local.get $p) (f64.add (local.get $q1x) (f64.mul (f64.load offset=24 (local.get $pv)) (local.get $dt))))
          (f64.store offset=32 (local.get $p) (f64.add (local.get $q1y) (f64.mul (f64.load offset=32 (local.get $pv)) (local.get $dt))))
          (f64.store offset=40 (local.get $p) (f64.add (local.get $q1z) (f64.mul (f64.load offset=40 (local.get $pv)) (local.get $dt))))
          (f64.store offset=48 (local.get $p) (f64.add (local.get $q2x) (f64.mul (f64.load offset=48 (local.get $pv)) (local.get $dt))))
          (f64.store offset=56 (local.get $p) (f64.add (local.get $q2y) (f64.mul (f64.load offset=56 (local.get $pv)) (local.get $dt))))
          (f64.store offset=64 (local.get $p) (f64.add (local.get $q2z) (f64.mul (f64.load offset=64 (local.get $pv)) (local.get $dt))))
          (call $m_shake (local.get $p)
            (local.get $q0x) (local.get $q0y) (local.get $q0z)
            (local.get $q1x) (local.get $q1y) (local.get $q1z)
            (local.get $q2x) (local.get $q2y) (local.get $q2z))
          (f64.store offset=0 (local.get $pv) (f64.div (f64.sub (f64.load offset=0 (local.get $p)) (local.get $q0x)) (local.get $dt)))
          (f64.store offset=8 (local.get $pv) (f64.div (f64.sub (f64.load offset=8 (local.get $p)) (local.get $q0y)) (local.get $dt)))
          (f64.store offset=16 (local.get $pv) (f64.div (f64.sub (f64.load offset=16 (local.get $p)) (local.get $q0z)) (local.get $dt)))
          (f64.store offset=24 (local.get $pv) (f64.div (f64.sub (f64.load offset=24 (local.get $p)) (local.get $q1x)) (local.get $dt)))
          (f64.store offset=32 (local.get $pv) (f64.div (f64.sub (f64.load offset=32 (local.get $p)) (local.get $q1y)) (local.get $dt)))
          (f64.store offset=40 (local.get $pv) (f64.div (f64.sub (f64.load offset=40 (local.get $p)) (local.get $q1z)) (local.get $dt)))
          (f64.store offset=48 (local.get $pv) (f64.div (f64.sub (f64.load offset=48 (local.get $p)) (local.get $q2x)) (local.get $dt)))
          (f64.store offset=56 (local.get $pv) (f64.div (f64.sub (f64.load offset=56 (local.get $p)) (local.get $q2y)) (local.get $dt)))
          (f64.store offset=64 (local.get $pv) (f64.div (f64.sub (f64.load offset=64 (local.get $p)) (local.get $q2z)) (local.get $dt)))))
      (local.set $bsum
        (f64.add (local.get $bsum)
          (f64.mul (global.get $m_MO)
            (f64.add
              (f64.add (f64.abs (f64.load offset=0 (local.get $p))) (f64.abs (f64.load offset=8 (local.get $p))))
              (f64.abs (f64.load offset=16 (local.get $p)))))))
      (local.set $bsum
        (f64.add (local.get $bsum)
          (f64.mul (global.get $m_MH)
            (f64.add
              (f64.add (f64.abs (f64.load offset=24 (local.get $p))) (f64.abs (f64.load offset=32 (local.get $p))))
              (f64.abs (f64.load offset=40 (local.get $p)))))))
      (local.set $bsum
        (f64.add (local.get $bsum)
          (f64.mul (global.get $m_MH)
            (f64.add
              (f64.add (f64.abs (f64.load offset=48 (local.get $p))) (f64.abs (f64.load offset=56 (local.get $p))))
              (f64.abs (f64.load offset=64 (local.get $p)))))))
      ;; the pair's second molecule, in order
      (if (local.get $two)
        (then
          (local.set $p (i32.add (local.get $p) (i32.const 72)))
          (local.set $bsum
            (f64.add (local.get $bsum)
              (f64.mul (global.get $m_MO)
                (f64.add
                  (f64.add (f64.abs (f64.load offset=0 (local.get $p))) (f64.abs (f64.load offset=8 (local.get $p))))
                  (f64.abs (f64.load offset=16 (local.get $p)))))))
          (local.set $bsum
            (f64.add (local.get $bsum)
              (f64.mul (global.get $m_MH)
                (f64.add
                  (f64.add (f64.abs (f64.load offset=24 (local.get $p))) (f64.abs (f64.load offset=32 (local.get $p))))
                  (f64.abs (f64.load offset=40 (local.get $p)))))))
          (local.set $bsum
            (f64.add (local.get $bsum)
              (f64.mul (global.get $m_MH)
                (f64.add
                  (f64.add (f64.abs (f64.load offset=48 (local.get $p))) (f64.abs (f64.load offset=56 (local.get $p))))
                  (f64.abs (f64.load offset=64 (local.get $p)))))))
          (local.set $m (i32.add (local.get $m) (i32.const 1)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $dl)))
  ;; 4. steps5 + 1, then the forces (their ledger row carries the new steps5)
  (i64.store offset=672 (global.get $HEAD0)
    (i64.add (i64.load offset=672 (global.get $HEAD0)) (i64.const 1)))  ;; steps5
  (local.set $asum (call $m_forces))
  (f64.store offset=896 (global.get $HEAD0)
    (f64.add (f64.load offset=896 (global.get $HEAD0)) (f64.mul (local.get $dt) (local.get $asum))))  ;; asum5
  (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))  ;; ekin5
  (f64.store offset=920 (global.get $HEAD0) (call $m_ekmean))  ;; ekmean5
  (f64.store offset=848 (global.get $HEAD0)
    (f64.add (f64.load offset=752 (global.get $HEAD0)) (f64.load offset=920 (global.get $HEAD0))))  ;; etest5
  (f64.store offset=840 (global.get $HEAD0)
    (f64.add (f64.load offset=752 (global.get $HEAD0))
      (f64.mul (f64.const 0.5)
        (f64.add (f64.load offset=832 (global.get $HEAD0)) (f64.load offset=760 (global.get $HEAD0))))))  ;; elf5
  (f64.store offset=904 (global.get $HEAD0)
    (f64.add (f64.load offset=904 (global.get $HEAD0)) (f64.div (local.get $bsum) (local.get $dt))))  ;; bsum5
  (f64.store offset=912 (global.get $HEAD0)
    (f64.max (f64.load offset=912 (global.get $HEAD0))
      (f64.abs
        (f64.sub
          (f64.sub (f64.load offset=840 (global.get $HEAD0)) (f64.load offset=768 (global.get $HEAD0)))
          (f64.load offset=776 (global.get $HEAD0))))))  ;; wander5
  ;; 5. the bath when on: t = max(temperature, 1.0);
  ;; lambda = sqrt(max(1.0 + ((dt / tau) ((t0 / t) - 1.0)), 0.0)); every velocity component times lambda
  (if (i32.load offset=728 (global.get $HEAD0))  ;; bath_on5
    (then
      (local.set $t (f64.max (call $m_temp) (f64.const 1.0)))
      (local.set $lam
        (f64.sqrt
          (f64.max
            (f64.add (f64.const 1.0)
              (f64.mul
                (f64.div (local.get $dt) (f64.load offset=744 (global.get $HEAD0)))  ;; bath_tau
                (f64.sub (f64.div (f64.load offset=736 (global.get $HEAD0)) (local.get $t)) (f64.const 1.0))))  ;; bath_t0
            (f64.const 0.0))))
      (local.set $ns (i32.mul (local.get $n) (i32.const 3)))
      (local.set $s (i32.const 0))
      (block $bd
        (loop $bl
          (br_if $bd (i32.ge_u (local.get $s) (local.get $ns)))
          (local.set $pv (i32.add (global.get $V5) (call $m_site (local.get $s))))
          (f64.store offset=0 (local.get $pv) (f64.mul (f64.load offset=0 (local.get $pv)) (local.get $lam)))
          (f64.store offset=8 (local.get $pv) (f64.mul (f64.load offset=8 (local.get $pv)) (local.get $lam)))
          (f64.store offset=16 (local.get $pv) (f64.mul (f64.load offset=16 (local.get $pv)) (local.get $lam)))
          (local.set $s (i32.add (local.get $s) (i32.const 1)))
          (br $bl)))
      (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))))  ;; ekin5
  ;; 6. the momentum: q = P - p0; mom_peak5 = max(mom_peak5, sqrt((qx qx + qy qy) + qz qz))
  (local.set $qx (f64.sub (call $m_pax (i32.const 0)) (f64.load offset=856 (global.get $HEAD0))))  ;; p0x
  (local.set $qy (f64.sub (call $m_pax (i32.const 8)) (f64.load offset=864 (global.get $HEAD0))))  ;; p0y
  (local.set $qz (f64.sub (call $m_pax (i32.const 16)) (f64.load offset=872 (global.get $HEAD0))))  ;; p0z
  (f64.store offset=880 (global.get $HEAD0)
    (f64.max (f64.load offset=880 (global.get $HEAD0))
      (f64.sqrt
        (call $m_dot (local.get $qx) (local.get $qy) (local.get $qz)
          (local.get $qx) (local.get $qy) (local.get $qz))))))  ;; mom_peak5

;; ---------------------------------------------------------------------------------------------
;; SPEC_S5 section 7: marks

;; $m_mark(px, py, pz, size, ax, ay, az, rgba, tag, flags): append one 52-byte Instance record (SPEC.md
;; section 7) at mark_count5, kind 7 (Sphere).
;;   px, py, pz: position, angstrom. size: the radius on all three axes. ax, ay, az: aux.
;;   rgba: the four colour bytes as one little-endian word. tag: 0 a site, 1 + m a composite.
;;   flags: the flags byte (bit 0 pin, bit 1 coarse, bit 2 DECLARED).
;; Reads mark_count5 @824. Writes one record and mark_count5.
;; Must not break: the record is zeroed whole first (angle, detail and variant stay zero); every f64
;; becomes f32 by demotion; the count is stored last.
(func $m_mark
  (param $px f64) (param $py f64) (param $pz f64) (param $size f64)
  (param $ax f64) (param $ay f64) (param $az f64)
  (param $rgba i32) (param $tag i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS5) (i32.mul (i32.load offset=824 (global.get $HEAD0)) (i32.const 52))))  ;; mark_count5
  ;; zero the 52 bytes: six 8-byte stores and one 4-byte store at 48
  (i64.store offset=0 (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  ;; pos @0, size @12, aux @24 (f32 each); rgba @40; tag @44; kind @48; flags @50
  (f32.store offset=0 (local.get $p) (f32.demote_f64 (local.get $px)))
  (f32.store offset=4 (local.get $p) (f32.demote_f64 (local.get $py)))
  (f32.store offset=8 (local.get $p) (f32.demote_f64 (local.get $pz)))
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $size)))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $size)))
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (local.get $size)))
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))
  (f32.store offset=28 (local.get $p) (f32.demote_f64 (local.get $ay)))
  (f32.store offset=32 (local.get $p) (f32.demote_f64 (local.get $az)))
  (i32.store offset=40 (local.get $p) (local.get $rgba))
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (i32.const 7))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  (i32.store offset=824 (global.get $HEAD0)
    (i32.add (i32.load offset=824 (global.get $HEAD0)) (i32.const 1))))  ;; mark_count5

;; $m_marks: rewrite the marks (SPEC_S5 section 7; referee `Mirror`). First every FINE molecule m
;; ascending, its sites k ascending: the site at its place with x and y reduced into the box, radius
;; 0.5 (O) or the f32 nearest 0.3 (H), aux its velocity, the drawing's colours, tag 0, flags 4. Then
;; ONE mark per composite by its lowest member m ascending: the members' centre of mass about the
;; first member's oxygen, d per site with x and y reduced, sx = sx + (MASS[k] d), mt_c = mt_c + MASS[k]
;; from 0.0; cm = sx / mt_c; com = ref + cm; rg = sqrt(rg2 / mt_c) with rg2 = rg2 + (MASS[k] ((dd_x dd_x
;; + dd_y dd_y) + dd_z dd_z)), dd = d - cm; radius rg, aux (g, 0, 0), white, tag 1 + m, flags 1 |
;; coarse << 1 | 4. At most 432 + 144 = 576 records.
;; Reads n5, side5, R5, V5, MOL5. Writes MARKS5, mark_count5.
;; Must not break: the reduction rounds half away from zero; fine sites first, then composites.
(func $m_marks
  (local $n i32) (local $m i32) (local $mm i32) (local $k i32) (local $p i32) (local $pv i32) (local $g i32)
  (local $L f64) (local $mk f64) (local $refx f64) (local $refy f64) (local $refz f64)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $sx f64) (local $sy f64) (local $sz f64)
  (local $mtc f64) (local $cx f64) (local $cy f64) (local $cz f64) (local $rg2 f64)
  (local $ddx f64) (local $ddy f64) (local $ddz f64) (local $comx f64) (local $comy f64) (local $comz f64)
  (i32.store offset=824 (global.get $HEAD0) (i32.const 0))  ;; mark_count5
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $L (f64.load offset=648 (global.get $HEAD0)))  ;; side5
  ;; one pass: fine molecule m's three sites
  (block $fd
    (loop $fl
      (br_if $fd (i32.ge_u (local.get $m) (local.get $n)))
      (if (i32.eqz (i32.load offset=0 (call $m_mol (local.get $m))))  ;; coarse
        (then
          (local.set $k (i32.const 0))
          (block $kd
            (loop $kl
              (br_if $kd (i32.ge_u (local.get $k) (i32.const 3)))
              (local.set $p (i32.add (global.get $R5)
                (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
              (local.set $pv (i32.add (global.get $V5)
                (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
              (if (i32.eqz (local.get $k))
                (then
                  (call $m_mark
                    (call $m_image (f64.load offset=0 (local.get $p)))
                    (call $m_image (f64.load offset=8 (local.get $p)))
                    (f64.load offset=16 (local.get $p))
                    (f64.const 0.5)
                    (f64.load offset=0 (local.get $pv)) (f64.load offset=8 (local.get $pv)) (f64.load offset=16 (local.get $pv))
                    (i32.const 0xFF323ACC) (i32.const 0) (i32.const 4)))
                (else
                  (call $m_mark
                    (call $m_image (f64.load offset=0 (local.get $p)))
                    (call $m_image (f64.load offset=8 (local.get $p)))
                    (f64.load offset=16 (local.get $p))
                    (f64.const 0x1.333334p-2)
                    (f64.load offset=0 (local.get $pv)) (f64.load offset=8 (local.get $pv)) (f64.load offset=16 (local.get $pv))
                    (i32.const 0xFFE8ECEC) (i32.const 0) (i32.const 4))))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $kl)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $fl)))
  ;; one pass: the composite whose lowest member is m
  (local.set $m (i32.const 0))
  (block $cd
    (loop $cl
      (br_if $cd (i32.ge_u (local.get $m) (local.get $n)))
      (if (call $m_lowest (local.get $m))
        (then
          (local.set $p (i32.add (global.get $R5) (call $m_site (i32.mul (local.get $m) (i32.const 3)))))
          (local.set $refx (f64.load offset=0 (local.get $p)))
          (local.set $refy (f64.load offset=8 (local.get $p)))
          (local.set $refz (f64.load offset=16 (local.get $p)))
          (local.set $sx (f64.const 0.0))
          (local.set $sy (f64.const 0.0))
          (local.set $sz (f64.const 0.0))
          (local.set $mtc (f64.const 0.0))
          (local.set $g (i32.const 0))
          ;; the first sweep over the members' sites: sx and mt_c
          (local.set $mm (local.get $m))
          (block $sd
            (loop $sl
              (br_if $sd (i32.ge_u (local.get $mm) (local.get $n)))
              (if (call $m_member (local.get $m) (local.get $mm))
                (then
                  (local.set $g (i32.add (local.get $g) (i32.const 1)))
                  (local.set $k (i32.const 0))
                  (block $kd2
                    (loop $kl2
                      (br_if $kd2 (i32.ge_u (local.get $k) (i32.const 3)))
                      (local.set $p (i32.add (global.get $R5)
                        (call $m_site (i32.add (i32.mul (local.get $mm) (i32.const 3)) (local.get $k)))))
                      (local.set $mk (call $m_mass (local.get $k)))
                      (local.set $dx (call $m_image (f64.sub (f64.load offset=0 (local.get $p)) (local.get $refx))))
                      (local.set $dy (call $m_image (f64.sub (f64.load offset=8 (local.get $p)) (local.get $refy))))
                      (local.set $dz (f64.sub (f64.load offset=16 (local.get $p)) (local.get $refz)))
                      (local.set $sx (f64.add (local.get $sx) (f64.mul (local.get $mk) (local.get $dx))))
                      (local.set $sy (f64.add (local.get $sy) (f64.mul (local.get $mk) (local.get $dy))))
                      (local.set $sz (f64.add (local.get $sz) (f64.mul (local.get $mk) (local.get $dz))))
                      (local.set $mtc (f64.add (local.get $mtc) (local.get $mk)))
                      (local.set $k (i32.add (local.get $k) (i32.const 1)))
                      (br $kl2)))))
              (local.set $mm (i32.add (local.get $mm) (i32.const 1)))
              (br $sl)))
          (local.set $cx (f64.div (local.get $sx) (local.get $mtc)))
          (local.set $cy (f64.div (local.get $sy) (local.get $mtc)))
          (local.set $cz (f64.div (local.get $sz) (local.get $mtc)))
          ;; the second sweep: rg2 about cm, d formed as in the first
          (local.set $rg2 (f64.const 0.0))
          (local.set $mm (local.get $m))
          (block $rd
            (loop $rl
              (br_if $rd (i32.ge_u (local.get $mm) (local.get $n)))
              (if (call $m_member (local.get $m) (local.get $mm))
                (then
                  (local.set $k (i32.const 0))
                  (block $kd3
                    (loop $kl3
                      (br_if $kd3 (i32.ge_u (local.get $k) (i32.const 3)))
                      (local.set $p (i32.add (global.get $R5)
                        (call $m_site (i32.add (i32.mul (local.get $mm) (i32.const 3)) (local.get $k)))))
                      (local.set $mk (call $m_mass (local.get $k)))
                      (local.set $dx (call $m_image (f64.sub (f64.load offset=0 (local.get $p)) (local.get $refx))))
                      (local.set $dy (call $m_image (f64.sub (f64.load offset=8 (local.get $p)) (local.get $refy))))
                      (local.set $dz (f64.sub (f64.load offset=16 (local.get $p)) (local.get $refz)))
                      (local.set $ddx (f64.sub (local.get $dx) (local.get $cx)))
                      (local.set $ddy (f64.sub (local.get $dy) (local.get $cy)))
                      (local.set $ddz (f64.sub (local.get $dz) (local.get $cz)))
                      (local.set $rg2
                        (f64.add (local.get $rg2)
                          (f64.mul (local.get $mk)
                            (call $m_dot (local.get $ddx) (local.get $ddy) (local.get $ddz)
                              (local.get $ddx) (local.get $ddy) (local.get $ddz)))))
                      (local.set $k (i32.add (local.get $k) (i32.const 1)))
                      (br $kl3)))))
              (local.set $mm (i32.add (local.get $mm) (i32.const 1)))
              (br $rl)))
          (local.set $comx (f64.add (local.get $refx) (local.get $cx)))
          (local.set $comy (f64.add (local.get $refy) (local.get $cy)))
          (local.set $comz (f64.add (local.get $refz) (local.get $cz)))
          (call $m_mark
            (call $m_image (local.get $comx))
            (call $m_image (local.get $comy))
            (local.get $comz)
            (f64.sqrt (f64.div (local.get $rg2) (local.get $mtc)))
            (f64.convert_i32_s (local.get $g)) (f64.const 0.0) (f64.const 0.0)
            (i32.const 0xFFFFFFFF)
            (i32.add (i32.const 1) (local.get $m))
            (i32.or (i32.or (i32.const 1) (i32.shl (i32.load offset=0 (call $m_mol (local.get $m))) (i32.const 1)))
              (i32.const 4)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $cl))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S5 section 3: the rigid row and the swap

;; $m_det(m) -> f64: the determinant of a 3 by 3 matrix, rows m0, m1, m2 (SPEC_S5 section 3; record
;; `solve3`'s `det`): ((m00 (m11 m22 - m12 m21)) - (m01 (m10 m22 - m12 m20))) + (m02 (m10 m21 - m11 m20)).
(func $m_det
  (param $m00 f64) (param $m01 f64) (param $m02 f64)
  (param $m10 f64) (param $m11 f64) (param $m12 f64)
  (param $m20 f64) (param $m21 f64) (param $m22 f64) (result f64)
  (f64.add
    (f64.sub
      (f64.mul (local.get $m00)
        (f64.sub (f64.mul (local.get $m11) (local.get $m22)) (f64.mul (local.get $m12) (local.get $m21))))
      (f64.mul (local.get $m01)
        (f64.sub (f64.mul (local.get $m10) (local.get $m22)) (f64.mul (local.get $m12) (local.get $m20)))))
    (f64.mul (local.get $m02)
      (f64.sub (f64.mul (local.get $m10) (local.get $m21)) (f64.mul (local.get $m11) (local.get $m20))))))

;; $m_solve3(out, a, b): x with a x = b by Cramer's rule (SPEC_S5 section 3; record `solve3`,
;; tip3p.rs:468): d = det(a); x_c = det(a with column c replaced by b) / d.
;;   out: where the three f64 go. a00 to a22: the matrix by rows. b0 to b2: the right side.
(func $m_solve3 (param $out i32)
  (param $a00 f64) (param $a01 f64) (param $a02 f64)
  (param $a10 f64) (param $a11 f64) (param $a12 f64)
  (param $a20 f64) (param $a21 f64) (param $a22 f64)
  (param $b0 f64) (param $b1 f64) (param $b2 f64)
  (local $d f64)
  (local.set $d
    (call $m_det (local.get $a00) (local.get $a01) (local.get $a02)
      (local.get $a10) (local.get $a11) (local.get $a12)
      (local.get $a20) (local.get $a21) (local.get $a22)))
  (f64.store offset=0 (local.get $out)
    (f64.div
      (call $m_det (local.get $b0) (local.get $a01) (local.get $a02)
        (local.get $b1) (local.get $a11) (local.get $a12)
        (local.get $b2) (local.get $a21) (local.get $a22))
      (local.get $d)))
  (f64.store offset=8 (local.get $out)
    (f64.div
      (call $m_det (local.get $a00) (local.get $b0) (local.get $a02)
        (local.get $a10) (local.get $b1) (local.get $a12)
        (local.get $a20) (local.get $b2) (local.get $a22))
      (local.get $d)))
  (f64.store offset=16 (local.get $out)
    (f64.div
      (call $m_det (local.get $a00) (local.get $a01) (local.get $b0)
        (local.get $a10) (local.get $a11) (local.get $b1)
        (local.get $a20) (local.get $a21) (local.get $b2))
      (local.get $d))))

;; $m_rigid(m) -> i32 (export "m_rigid"): molecule m's rigid row in ROW5 (SPEC_S5 section 3; record
;; `rigid_velocity`, tip3p.rs:198): its nine site coordinates, its centre-of-mass velocity cv and its
;; angular velocity omega = I^-1 l about the centre of mass. c and cv from 0.0, per site k ascending,
;; per axis: c_d = c_d + ((MASS[k] r_d) / mt), cv likewise; l and I from 0.0 per site: dd = r_k - c,
;; u = v_k - cv, x = dd cross u; l_a = l_a + (MASS[k] x_a); I_ab = I_ab + (MASS[k] ((a = b ? dot(dd, dd)
;; : 0.0) - (dd_a dd_b))).
;;   m: the molecule. Result: the ROW5 address; 0 when m is not below n5 (nothing written).
;; Reads n5, R5, V5. Writes ROW5, one row of 15 f64 overwritten by each call.
(func $m_rigid (export "m_rigid") (param $m i32) (result i32)
  (local $k i32) (local $p i32) (local $pv i32)
  (local $mt f64) (local $mk f64) (local $dd2 f64)
  (local $cx f64) (local $cy f64) (local $cz f64) (local $cvx f64) (local $cvy f64) (local $cvz f64)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $ux f64) (local $uy f64) (local $uz f64)
  (local $xx f64) (local $xy f64) (local $xz f64) (local $lx f64) (local $ly f64) (local $lz f64)
  (local $i00 f64) (local $i01 f64) (local $i02 f64)
  (local $i10 f64) (local $i11 f64) (local $i12 f64)
  (local $i20 f64) (local $i21 f64) (local $i22 f64)
  (if (i32.ge_u (local.get $m) (i32.load offset=640 (global.get $HEAD0)))  ;; n5
    (then (return (i32.const 0))))
  (local.set $mt (call $m_mt))
  ;; one pass: site k into c and cv
  (block $cd
    (loop $cl
      (br_if $cd (i32.ge_u (local.get $k) (i32.const 3)))
      (local.set $p (i32.add (global.get $R5)
        (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
      (local.set $pv (i32.add (global.get $V5)
        (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
      (local.set $mk (call $m_mass (local.get $k)))
      (local.set $cx (f64.add (local.get $cx) (f64.div (f64.mul (local.get $mk) (f64.load offset=0 (local.get $p))) (local.get $mt))))
      (local.set $cy (f64.add (local.get $cy) (f64.div (f64.mul (local.get $mk) (f64.load offset=8 (local.get $p))) (local.get $mt))))
      (local.set $cz (f64.add (local.get $cz) (f64.div (f64.mul (local.get $mk) (f64.load offset=16 (local.get $p))) (local.get $mt))))
      (local.set $cvx (f64.add (local.get $cvx) (f64.div (f64.mul (local.get $mk) (f64.load offset=0 (local.get $pv))) (local.get $mt))))
      (local.set $cvy (f64.add (local.get $cvy) (f64.div (f64.mul (local.get $mk) (f64.load offset=8 (local.get $pv))) (local.get $mt))))
      (local.set $cvz (f64.add (local.get $cvz) (f64.div (f64.mul (local.get $mk) (f64.load offset=16 (local.get $pv))) (local.get $mt))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $cl)))
  ;; one pass: site k into l and I
  (local.set $k (i32.const 0))
  (block $ld
    (loop $ll
      (br_if $ld (i32.ge_u (local.get $k) (i32.const 3)))
      (local.set $p (i32.add (global.get $R5)
        (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
      (local.set $pv (i32.add (global.get $V5)
        (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
      (local.set $mk (call $m_mass (local.get $k)))
      (local.set $dx (f64.sub (f64.load offset=0 (local.get $p)) (local.get $cx)))
      (local.set $dy (f64.sub (f64.load offset=8 (local.get $p)) (local.get $cy)))
      (local.set $dz (f64.sub (f64.load offset=16 (local.get $p)) (local.get $cz)))
      (local.set $ux (f64.sub (f64.load offset=0 (local.get $pv)) (local.get $cvx)))
      (local.set $uy (f64.sub (f64.load offset=8 (local.get $pv)) (local.get $cvy)))
      (local.set $uz (f64.sub (f64.load offset=16 (local.get $pv)) (local.get $cvz)))
      (local.set $xx (f64.sub (f64.mul (local.get $dy) (local.get $uz)) (f64.mul (local.get $dz) (local.get $uy))))
      (local.set $xy (f64.sub (f64.mul (local.get $dz) (local.get $ux)) (f64.mul (local.get $dx) (local.get $uz))))
      (local.set $xz (f64.sub (f64.mul (local.get $dx) (local.get $uy)) (f64.mul (local.get $dy) (local.get $ux))))
      (local.set $lx (f64.add (local.get $lx) (f64.mul (local.get $mk) (local.get $xx))))
      (local.set $ly (f64.add (local.get $ly) (f64.mul (local.get $mk) (local.get $xy))))
      (local.set $lz (f64.add (local.get $lz) (f64.mul (local.get $mk) (local.get $xz))))
      (local.set $dd2
        (call $m_dot (local.get $dx) (local.get $dy) (local.get $dz) (local.get $dx) (local.get $dy) (local.get $dz)))
      (local.set $i00 (f64.add (local.get $i00)
        (f64.mul (local.get $mk) (f64.sub (local.get $dd2) (f64.mul (local.get $dx) (local.get $dx))))))
      (local.set $i01 (f64.add (local.get $i01)
        (f64.mul (local.get $mk) (f64.sub (f64.const 0.0) (f64.mul (local.get $dx) (local.get $dy))))))
      (local.set $i02 (f64.add (local.get $i02)
        (f64.mul (local.get $mk) (f64.sub (f64.const 0.0) (f64.mul (local.get $dx) (local.get $dz))))))
      (local.set $i10 (f64.add (local.get $i10)
        (f64.mul (local.get $mk) (f64.sub (f64.const 0.0) (f64.mul (local.get $dy) (local.get $dx))))))
      (local.set $i11 (f64.add (local.get $i11)
        (f64.mul (local.get $mk) (f64.sub (local.get $dd2) (f64.mul (local.get $dy) (local.get $dy))))))
      (local.set $i12 (f64.add (local.get $i12)
        (f64.mul (local.get $mk) (f64.sub (f64.const 0.0) (f64.mul (local.get $dy) (local.get $dz))))))
      (local.set $i20 (f64.add (local.get $i20)
        (f64.mul (local.get $mk) (f64.sub (f64.const 0.0) (f64.mul (local.get $dz) (local.get $dx))))))
      (local.set $i21 (f64.add (local.get $i21)
        (f64.mul (local.get $mk) (f64.sub (f64.const 0.0) (f64.mul (local.get $dz) (local.get $dy))))))
      (local.set $i22 (f64.add (local.get $i22)
        (f64.mul (local.get $mk) (f64.sub (local.get $dd2) (f64.mul (local.get $dz) (local.get $dz))))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $ll)))
  ;; ROW5: the nine site coordinates (72 bytes copied bit for bit), cv @72, omega @96
  (call $m_copy (global.get $ROW5)
    (i32.add (global.get $R5) (call $m_site (i32.mul (local.get $m) (i32.const 3)))) (i32.const 72))
  (f64.store offset=72 (global.get $ROW5) (local.get $cvx))
  (f64.store offset=80 (global.get $ROW5) (local.get $cvy))
  (f64.store offset=88 (global.get $ROW5) (local.get $cvz))
  (call $m_solve3 (i32.add (global.get $ROW5) (i32.const 96))
    (local.get $i00) (local.get $i01) (local.get $i02)
    (local.get $i10) (local.get $i11) (local.get $i12)
    (local.get $i20) (local.get $i21) (local.get $i22)
    (local.get $lx) (local.get $ly) (local.get $lz))
  (global.get $ROW5))

;; $m_swap(s, t): exchange sites s and t in R5 and in V5, 24 bytes each as i64 (F5 is not swapped).
(func $m_swap (param $s i32) (param $t i32)
  (local $a i32) (local $b i32) (local $j i32) (local $x i64)
  ;; one pass: one 8-byte word of the two records, R5 then V5
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $j) (i32.const 24)))
      (local.set $a (i32.add (i32.add (global.get $R5) (call $m_site (local.get $s))) (local.get $j)))
      (local.set $b (i32.add (i32.add (global.get $R5) (call $m_site (local.get $t))) (local.get $j)))
      (local.set $x (i64.load (local.get $a)))
      (i64.store (local.get $a) (i64.load (local.get $b)))
      (i64.store (local.get $b) (local.get $x))
      (local.set $a (i32.add (i32.add (global.get $V5) (call $m_site (local.get $s))) (local.get $j)))
      (local.set $b (i32.add (i32.add (global.get $V5) (call $m_site (local.get $t))) (local.get $j)))
      (local.set $x (i64.load (local.get $a)))
      (i64.store (local.get $a) (i64.load (local.get $b)))
      (i64.store (local.get $b) (local.get $x))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br $l))))

;; $m_swap_top() (export "m_swap_top"): put the molecule with the highest hydrogen first, that hydrogen
;; its first (SPEC_S5 section 3 and Amendment 1 item 8; examples/export_water_slab.rs:22-30). top = the
;; molecule m and hydrogen h of the largest z over (m, 1), (m, 2), m ascending, a later site winning a
;; tie; if h = 2 swap sites 3m + 1 and 3m + 2; then swap site 3m + k with site k, k = 0 to 2. No scene:
;; nothing. Reads n5, R5. Writes R5, V5.
(func $m_swap_top (export "m_swap_top")
  (local $n i32) (local $m i32) (local $h i32) (local $bm i32) (local $bh i32) (local $k i32)
  (local $best f64) (local $z f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (if (i32.eqz (local.get $n)) (then (return)))
  (local.set $bh (i32.const 1))
  (local.set $best (f64.load offset=16 (i32.add (global.get $R5) (call $m_site (i32.const 1)))))
  ;; one pass: molecule m's two hydrogens, h = 1 then 2
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $h (i32.const 1))
      (block $hd
        (loop $hl
          (br_if $hd (i32.gt_u (local.get $h) (i32.const 2)))
          (local.set $z (f64.load offset=16 (i32.add (global.get $R5)
            (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $h))))))
          (if (f64.ge (local.get $z) (local.get $best))
            (then
              (local.set $best (local.get $z))
              (local.set $bm (local.get $m))
              (local.set $bh (local.get $h))))
          (local.set $h (i32.add (local.get $h) (i32.const 1)))
          (br $hl)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $ml)))
  (if (i32.eq (local.get $bh) (i32.const 2))
    (then
      (call $m_swap (i32.add (i32.mul (local.get $bm) (i32.const 3)) (i32.const 1))
        (i32.add (i32.mul (local.get $bm) (i32.const 3)) (i32.const 2)))))
  ;; one pass: site k with site 3 top + k
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $k) (i32.const 3)))
      (call $m_swap (local.get $k) (i32.add (i32.mul (local.get $bm) (i32.const 3)) (local.get $k)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $sl))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S5 section 4: boot and init

;; $m_zero_regions: zero every S5 region but the three tables (SPEC_S5 section 4). Byte counts: R5, V5,
;; F5, RELV5, VB5 10368 = 432 x 24; MOL5 4608 = 144 x 32; ELEM5 1152 = 36 x 32; CAND5 6912 = 144 x 48;
;; ORDER5 576 = 144 x 4; ROW5 120 = 15 x 8; DEG5 576 = 144 x 4; MARKS5 33280 = 640 x 52; SCR5 144.
(func $m_zero_regions
  (call $m_zero (global.get $R5) (i32.const 10368))
  (call $m_zero (global.get $V5) (i32.const 10368))
  (call $m_zero (global.get $F5) (i32.const 10368))
  (call $m_zero (global.get $RELV5) (i32.const 10368))
  (call $m_zero (global.get $MOL5) (i32.const 4608))
  (call $m_zero (global.get $ELEM5) (i32.const 1152))
  (call $m_zero (global.get $VB5) (i32.const 10368))
  (call $m_zero (global.get $CAND5) (i32.const 6912))
  (call $m_zero (global.get $ORDER5) (i32.const 576))
  (call $m_zero (global.get $ROW5) (i32.const 120))
  (call $m_zero (global.get $DEG5) (i32.const 576))
  (call $m_zero (global.get $MARKS5) (i32.const 33280))
  (call $m_zero (global.get $SCR5) (i32.const 144)))

;; m_boot() (export): zero the S5 header (the 288 bytes from 640) and every S5 region but CONST5,
;; SCENE0 and SCENE1; n5 <- 0 (no scene); ledger_count <- 0 (SPEC_S5 section 4). Before any scene every
;; f64 getter returns 0.0 and every i32 and i64 getter 0.
(func $m_boot (export "m_boot")
  (call $m_zero (i32.add (global.get $HEAD0) (i32.const 640)) (i32.const 288))
  (call $m_zero_regions)
  (i32.store offset=640 (global.get $HEAD0) (i32.const 0))  ;; n5
  (i32.store offset=60 (global.get $HEAD0) (i32.const 0)))  ;; ledger_count

;; $m_build(m, ox, oy, oz): molecule m of scenes 2 and 3 from its oxygen o (SPEC_S5 section 4): the
;; oxygen at o; hydrogen 1 at (o_x + (OH sinh), o_y + 0.0, o_z + (OH cosh)); hydrogen 2 at
;; (o_x + ((-OH) sinh), o_y + 0.0, o_z + (OH cosh)); sinh, cosh from CONST5. Writes R5 sites 3m to 3m + 2.
(func $m_build (param $m i32) (param $ox f64) (param $oy f64) (param $oz f64)
  (local $p i32) (local $sn f64) (local $cs f64)
  (local.set $p (i32.add (global.get $R5) (call $m_site (i32.mul (local.get $m) (i32.const 3)))))
  (local.set $sn (f64.load offset=0 (global.get $CONST5)))
  (local.set $cs (f64.load offset=8 (global.get $CONST5)))
  (f64.store offset=0 (local.get $p) (local.get $ox))
  (f64.store offset=8 (local.get $p) (local.get $oy))
  (f64.store offset=16 (local.get $p) (local.get $oz))
  (f64.store offset=24 (local.get $p) (f64.add (local.get $ox) (f64.mul (global.get $m_OH) (local.get $sn))))
  (f64.store offset=32 (local.get $p) (f64.add (local.get $oy) (f64.const 0.0)))
  (f64.store offset=40 (local.get $p) (f64.add (local.get $oz) (f64.mul (global.get $m_OH) (local.get $cs))))
  (f64.store offset=48 (local.get $p) (f64.add (local.get $ox) (f64.mul (f64.neg (global.get $m_OH)) (local.get $sn))))
  (f64.store offset=56 (local.get $p) (f64.add (local.get $oy) (f64.const 0.0)))
  (f64.store offset=64 (local.get $p) (f64.add (local.get $oz) (f64.mul (global.get $m_OH) (local.get $cs)))))

;; $m_set_rigid(m, cv, om): molecule m's site velocities for a rigid body (SPEC_S5 section 4; record
;; `set_rigid_velocity`, tip3p.rs:225): c_d = c_d + ((MASS[k] r_d) / mt) from 0.0, k ascending; per
;; site dd = r_k - c, x = (om_y dd_z - om_z dd_y, om_z dd_x - om_x dd_z, om_x dd_y - om_y dd_x),
;; v_k = cv + x per axis.
;;   m: the molecule. cvx, cvy, cvz: its centre-of-mass velocity. omx, omy, omz: its angular velocity.
;; Reads R5. Writes V5 of the molecule.
(func $m_set_rigid (param $m i32)
  (param $cvx f64) (param $cvy f64) (param $cvz f64) (param $omx f64) (param $omy f64) (param $omz f64)
  (local $k i32) (local $p i32) (local $pv i32) (local $mt f64) (local $mk f64)
  (local $cx f64) (local $cy f64) (local $cz f64) (local $dx f64) (local $dy f64) (local $dz f64)
  (local.set $mt (call $m_mt))
  ;; one pass: site k into c
  (block $cd
    (loop $cl
      (br_if $cd (i32.ge_u (local.get $k) (i32.const 3)))
      (local.set $p (i32.add (global.get $R5)
        (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
      (local.set $mk (call $m_mass (local.get $k)))
      (local.set $cx (f64.add (local.get $cx) (f64.div (f64.mul (local.get $mk) (f64.load offset=0 (local.get $p))) (local.get $mt))))
      (local.set $cy (f64.add (local.get $cy) (f64.div (f64.mul (local.get $mk) (f64.load offset=8 (local.get $p))) (local.get $mt))))
      (local.set $cz (f64.add (local.get $cz) (f64.div (f64.mul (local.get $mk) (f64.load offset=16 (local.get $p))) (local.get $mt))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $cl)))
  ;; one pass: site k's velocity
  (local.set $k (i32.const 0))
  (block $vd
    (loop $vl
      (br_if $vd (i32.ge_u (local.get $k) (i32.const 3)))
      (local.set $p (i32.add (global.get $R5)
        (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
      (local.set $pv (i32.add (global.get $V5)
        (call $m_site (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $k)))))
      (local.set $dx (f64.sub (f64.load offset=0 (local.get $p)) (local.get $cx)))
      (local.set $dy (f64.sub (f64.load offset=8 (local.get $p)) (local.get $cy)))
      (local.set $dz (f64.sub (f64.load offset=16 (local.get $p)) (local.get $cz)))
      (f64.store offset=0 (local.get $pv)
        (f64.add (local.get $cvx)
          (f64.sub (f64.mul (local.get $omy) (local.get $dz)) (f64.mul (local.get $omz) (local.get $dy)))))
      (f64.store offset=8 (local.get $pv)
        (f64.add (local.get $cvy)
          (f64.sub (f64.mul (local.get $omz) (local.get $dx)) (f64.mul (local.get $omx) (local.get $dz)))))
      (f64.store offset=16 (local.get $pv)
        (f64.add (local.get $cvz)
          (f64.sub (f64.mul (local.get $omx) (local.get $dy)) (f64.mul (local.get $omy) (local.get $dx)))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $vl))))

;; m_init(scene, fnv) -> i32 (export): start a scene (SPEC_S5 section 4; record `from_sites`,
;; `from_text`, tip3p.rs:114 and :176; referee `Mirror`).
;;   scene: 0 the seeded lattice start (SCENE0), 1 the shipped slab (SCENE1), 2 the fence, 3 the walls.
;;   fnv: the scene segment's FNV-1a 64 for scenes 0 and 1; 0 for scenes 2 and 3.
;; Result: 1, or 0 when refused: scene not 0 to 3 (unsigned, so negatives too); scene < 2 and the
;; digest of the segment's 17,312 bytes not fnv; scene >= 2 and fnv not 0; TERM5 without exactly one
;; row of each kind 1 to 4; the COULOMB_SF p1 and the LJ_SF p2 differing. A refusal adds one to
;; init_refusals5 and changes nothing else.
;; Else: zero the S5 header but init_refusals5 and every S5 region but the tables; ledger_count 0;
;; scene5; side5, floor5, ceil5, n5 from the scene (scenes 2 and 3: SCENE1's header values, n = 2);
;; the sites; each molecule SHAKEn from its own sites; $m_forces (unframed); each molecule's rigid
;; velocity (cv, om from the row; 0.0 for scenes 2 and 3); the bath on with the BATH row's T0, tau;
;; ekin5, kb5, elf5, l0_5, p0; every molecule's cell and grp -1.
;; Must not break: the refusals checked before anything is written; the order above.
(func $m_init (export "m_init") (param $scene i32) (param $fnv i64) (result i32)
  (local $bad i32) (local $seg i32) (local $hdr i32) (local $kind i32) (local $n i32) (local $m i32)
  (local $p i32) (local $row i32) (local $ir i32) (local $brow i32) (local $mp i32)
  (local $cvx f64) (local $cvy f64) (local $cvz f64) (local $omx f64) (local $omy f64) (local $omz f64)
  ;; the refusals, all checked before anything is written
  (local.set $bad (i32.gt_u (local.get $scene) (i32.const 3)))
  (local.set $seg
    (if (result i32) (i32.eq (local.get $scene) (i32.const 1))
      (then (global.get $SCENE1))
      (else (global.get $SCENE0))))
  (if (i32.eqz (local.get $bad))
    (then
      (if (i32.lt_u (local.get $scene) (i32.const 2))
        (then
          (local.set $bad (i64.ne (call $m_fnv (local.get $seg) (i32.const 17312)) (local.get $fnv))))
        (else
          (local.set $bad (i64.ne (local.get $fnv) (i64.const 0)))))))
  (local.set $kind (i32.const 1))
  (block $kd
    (loop $kl
      (br_if $kd (i32.gt_u (local.get $kind) (i32.const 4)))
      (if (i32.ne (call $m_kinds (local.get $kind)) (i32.const 1))
        (then (local.set $bad (i32.const 1))))
      (local.set $kind (i32.add (local.get $kind) (i32.const 1)))
      (br $kl)))
  (if (i32.eqz (local.get $bad))
    (then
      (local.set $bad
        (f64.ne (f64.load offset=24 (call $m_term (i32.const 1))) (f64.load offset=32 (call $m_term (i32.const 2)))))))
  (if (local.get $bad)
    (then
      (i32.store offset=812 (global.get $HEAD0)
        (i32.add (i32.load offset=812 (global.get $HEAD0)) (i32.const 1)))  ;; init_refusals5
      (return (i32.const 0))))
  ;; clear: the header but init_refusals5, every region but the tables; ledger_count 0
  (local.set $ir (i32.load offset=812 (global.get $HEAD0)))  ;; init_refusals5
  (call $m_zero (i32.add (global.get $HEAD0) (i32.const 640)) (i32.const 288))
  (i32.store offset=812 (global.get $HEAD0) (local.get $ir))  ;; init_refusals5
  (call $m_zero_regions)
  (i32.store offset=60 (global.get $HEAD0) (i32.const 0))  ;; ledger_count
  (i32.store offset=644 (global.get $HEAD0) (local.get $scene))  ;; scene5
  ;; side5, floor5, ceil5 from the scene's segment (scenes 2 and 3: SCENE1's); n5
  (local.set $hdr
    (if (result i32) (i32.lt_u (local.get $scene) (i32.const 2))
      (then (local.get $seg))
      (else (global.get $SCENE1))))
  (f64.store offset=648 (global.get $HEAD0) (f64.load offset=0 (local.get $hdr)))  ;; side5
  (f64.store offset=656 (global.get $HEAD0) (f64.load offset=8 (local.get $hdr)))  ;; floor5
  (f64.store offset=664 (global.get $HEAD0) (f64.load offset=16 (local.get $hdr)))  ;; ceil5
  (local.set $n
    (if (result i32) (i32.lt_u (local.get $scene) (i32.const 2))
      (then (i32.load offset=24 (local.get $hdr)))
      (else (i32.const 2))))
  (i32.store offset=640 (global.get $HEAD0) (local.get $n))  ;; n5
  ;; the sites: scenes 0 and 1 from the rows (72 bytes a molecule, bit for bit); 2 and 3 built
  (if (i32.lt_u (local.get $scene) (i32.const 2))
    (then
      (block $rd
        (loop $rl
          (br_if $rd (i32.ge_u (local.get $m) (local.get $n)))
          (call $m_copy
            (i32.add (global.get $R5) (call $m_site (i32.mul (local.get $m) (i32.const 3))))
            (i32.add (i32.add (local.get $seg) (i32.const 32)) (i32.mul (local.get $m) (i32.const 120)))
            (i32.const 72))
          (local.set $m (i32.add (local.get $m) (i32.const 1)))
          (br $rl))))
    (else
      (if (i32.eq (local.get $scene) (i32.const 2))
        (then
          (call $m_build (i32.const 0) (f64.const 0x1.ccccccccccccdp+2) (f64.const 9.0) (f64.const 0.0))
          (call $m_build (i32.const 1) (f64.const 0x1.7333333333333p+3) (f64.const 9.0) (f64.const 0.0)))
        (else
          (call $m_build (i32.const 0) (f64.const 3.0) (f64.const 3.0) (f64.const 0x1.8cccccccccccdp+3))
          (call $m_build (i32.const 1) (f64.const 12.0) (f64.const 12.0) (f64.const -0x1.6666666666666p+3))))))
  ;; each molecule: q = its sites, p = q, SHAKE(p, q), r = p; v stays 0.0
  (local.set $m (i32.const 0))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $p (i32.add (global.get $R5) (call $m_site (i32.mul (local.get $m) (i32.const 3)))))
      (call $m_shake (local.get $p)
        (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p)) (f64.load offset=16 (local.get $p))
        (f64.load offset=24 (local.get $p)) (f64.load offset=32 (local.get $p)) (f64.load offset=40 (local.get $p))
        (f64.load offset=48 (local.get $p)) (f64.load offset=56 (local.get $p)) (f64.load offset=64 (local.get $p)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $sl)))
  ;; the forces, unframed (framed5 is 0 after the clear); asum is not carried at init
  (drop (call $m_forces))
  ;; each molecule's rigid velocity: cv @72 and om @96 of its row for scenes 0 and 1, 0.0 else
  (local.set $m (i32.const 0))
  (block $vd
    (loop $vl
      (br_if $vd (i32.ge_u (local.get $m) (local.get $n)))
      (if (i32.lt_u (local.get $scene) (i32.const 2))
        (then
          (local.set $row (i32.add (i32.add (local.get $seg) (i32.const 32)) (i32.mul (local.get $m) (i32.const 120))))
          (local.set $cvx (f64.load offset=72 (local.get $row)))
          (local.set $cvy (f64.load offset=80 (local.get $row)))
          (local.set $cvz (f64.load offset=88 (local.get $row)))
          (local.set $omx (f64.load offset=96 (local.get $row)))
          (local.set $omy (f64.load offset=104 (local.get $row)))
          (local.set $omz (f64.load offset=112 (local.get $row)))))
      (call $m_set_rigid (local.get $m)
        (local.get $cvx) (local.get $cvy) (local.get $cvz) (local.get $omx) (local.get $omy) (local.get $omz))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $vl)))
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
  ;; every molecule: cell -1, grp -1
  (local.set $m (i32.const 0))
  (block $gd
    (loop $gl
      (br_if $gd (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $mp (call $m_mol (local.get $m)))
      (i32.store offset=16 (local.get $mp) (i32.const -1))  ;; cell
      (i32.store offset=8 (local.get $mp) (i32.const -1))  ;; grp
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $gl)))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S5 sections 5 and 6: the frame, the runs and the getters

;; m_set_frame(cx, cy, cz, half) (export): set the window, a box of half-width half about (cx, cy, cz),
;; angstrom; framed5 <- 1; mode5 <- 1 (the cube); bath_on5 <- 0, a framed run being constant energy
;; (SPEC_S5 section 5). Writes fcx @696, fcy @704, fcz @712, fhalf @720, framed5, mode5, bath_on5.
(func $m_set_frame (export "m_set_frame") (param $cx f64) (param $cy f64) (param $cz f64) (param $half f64)
  (f64.store offset=696 (global.get $HEAD0) (local.get $cx))  ;; fcx
  (f64.store offset=704 (global.get $HEAD0) (local.get $cy))  ;; fcy
  (f64.store offset=712 (global.get $HEAD0) (local.get $cz))  ;; fcz
  (f64.store offset=720 (global.get $HEAD0) (local.get $half))  ;; fhalf
  (i32.store offset=688 (global.get $HEAD0) (i32.const 1))  ;; framed5
  (i32.store offset=692 (global.get $HEAD0) (i32.const 1))  ;; mode5
  (i32.store offset=728 (global.get $HEAD0) (i32.const 0)))  ;; bath_on5

;; m_set_bath(on, t0, tau) (export): store the bath's switch, its temperature (K) and its time
;; constant (ps) (SPEC_S5 section 5). Writes bath_on5, bath_t0, bath_tau.
(func $m_set_bath (export "m_set_bath") (param $on i32) (param $t0 f64) (param $tau f64)
  (i32.store offset=728 (global.get $HEAD0) (local.get $on))  ;; bath_on5
  (f64.store offset=736 (global.get $HEAD0) (local.get $t0))  ;; bath_t0
  (f64.store offset=744 (global.get $HEAD0) (local.get $tau)))  ;; bath_tau

;; m_run(dt, tau, n) (export): the bath on at 300.0 K with time constant tau, then n steps of dt; no
;; close, no marks (SPEC_S5 section 5). With no scene it takes no step (Amendment 1 item 7).
;;   dt: ps. tau: ps. n: steps, signed.
(func $m_run (export "m_run") (param $dt f64) (param $tau f64) (param $n i32)
  (local $s i32)
  (i32.store offset=728 (global.get $HEAD0) (i32.const 1))  ;; bath_on5
  (f64.store offset=736 (global.get $HEAD0) (f64.const 300.0))  ;; bath_t0
  (f64.store offset=744 (global.get $HEAD0) (local.get $tau))  ;; bath_tau
  (if (i32.eqz (i32.load offset=640 (global.get $HEAD0))) (then (return)))  ;; n5
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $s) (local.get $n)))
      (call $m_step (local.get $dt))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l))))

;; m_advance(n) (export): n steps of DT with the current bath setting; no close, no marks (SPEC_S5
;; section 6). With no scene it takes no step (Amendment 1 item 7).
;;   n: steps, signed.
(func $m_advance (export "m_advance") (param $n i32)
  (local $s i32)
  (if (i32.eqz (i32.load offset=640 (global.get $HEAD0))) (then (return)))  ;; n5
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $s) (local.get $n)))
      (call $m_step (global.get $m_DT))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l))))

;; m_frame(nf) -> i32 (export): nf frames of FSUB5 = 8 steps of DT, a close after each, then the marks
;; (SPEC_S5 section 5). Result: mark_count5; 0 with no scene.
;;   nf: frames, signed. Writes what $m_step, $m_close and $m_marks write.
(func $m_frame (export "m_frame") (param $nf i32) (result i32)
  (local $f i32) (local $s i32)
  (if (i32.eqz (i32.load offset=640 (global.get $HEAD0))) (then (return (i32.const 0))))  ;; n5
  ;; one pass: one frame
  (block $fd
    (loop $fl
      (br_if $fd (i32.ge_s (local.get $f) (local.get $nf)))
      (local.set $s (i32.const 0))
      (block $sd
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $s) (i32.const 8)))
          (call $m_step (global.get $m_DT))
          (local.set $s (i32.add (local.get $s) (i32.const 1)))
          (br $sl)))
      (call $m_close)
      (local.set $f (i32.add (local.get $f) (i32.const 1)))
      (br $fl)))
  (call $m_marks)
  (i32.load offset=824 (global.get $HEAD0)))  ;; mark_count5

;; The getters below read one header field each (SPEC_S5 section 6; referee `Mirror`).
;; m_e_kin() -> f64: the live kinetic energy, $m_ekin, kJ/mol (Amendment 1 item 7).
(func $m_e_kin (export "m_e_kin") (result f64) (call $m_ekin))
;; m_e_pot() -> f64: epot5, kJ/mol.
(func $m_e_pot (export "m_e_pot") (result f64) (f64.load offset=752 (global.get $HEAD0)))  ;; epot5
;; m_energy() -> f64: elf5, the energy a constant-energy run holds, kJ/mol.
(func $m_energy (export "m_energy") (result f64) (f64.load offset=840 (global.get $HEAD0)))  ;; elf5
;; m_e_test() -> f64: etest5 = epot5 + ekmean5, kJ/mol.
(func $m_e_test (export "m_e_test") (result f64) (f64.load offset=848 (global.get $HEAD0)))  ;; etest5
;; m_work() -> f64: work5, the energy handed across the window, kJ/mol.
(func $m_work (export "m_work") (result f64) (f64.load offset=768 (global.get $HEAD0)))  ;; work5
;; m_wander() -> f64: wander5, the largest |(elf5 - work5) - l0_5|, kJ/mol.
(func $m_wander (export "m_wander") (result f64) (f64.load offset=912 (global.get $HEAD0)))  ;; wander5
;; m_mom_peak() -> f64: mom_peak5, the largest |P - p0|, amu angstrom per picosecond.
(func $m_mom_peak (export "m_mom_peak") (result f64) (f64.load offset=880 (global.get $HEAD0)))  ;; mom_peak5

;; m_mom_bound() -> f64 (export): the momentum residual's worst-case bound (SPEC_S5 section 6):
;; ((((6.0 + f64(maxdeg5)) 2^-52) ACCEL) asum5) + ((2.0 2^-52) bsum5). Reads maxdeg5, asum5, bsum5.
(func $m_mom_bound (export "m_mom_bound") (result f64)
  (f64.add
    (f64.mul
      (f64.mul
        (f64.mul
          (f64.add (f64.const 6.0) (f64.convert_i32_s (i32.load offset=828 (global.get $HEAD0))))  ;; maxdeg5
          (f64.const 0x1p-52))
        (global.get $m_ACCEL))
      (f64.load offset=896 (global.get $HEAD0)))  ;; asum5
    (f64.mul (f64.mul (f64.const 2.0) (f64.const 0x1p-52)) (f64.load offset=904 (global.get $HEAD0)))))  ;; bsum5

;; m_side() -> f64: side5, the box's edge across, angstrom.
(func $m_side (export "m_side") (result f64) (f64.load offset=648 (global.get $HEAD0)))  ;; side5
;; m_fhalf() -> f64: fhalf, the window's half-width, angstrom.
(func $m_fhalf (export "m_fhalf") (result f64) (f64.load offset=720 (global.get $HEAD0)))  ;; fhalf
;; m_n() -> i32: n5, molecules in the scene (0 none).
(func $m_n (export "m_n") (result i32) (i32.load offset=640 (global.get $HEAD0)))  ;; n5
;; m_live() -> i32: live5, live elements.
(func $m_live (export "m_live") (result i32) (i32.load offset=820 (global.get $HEAD0)))  ;; live5
;; m_refusals() -> i32: refusals5, composites whose sites the face cut, once a refresh each.
(func $m_refusals (export "m_refusals") (result i32) (i32.load offset=808 (global.get $HEAD0)))  ;; refusals5
;; m_init_refusals() -> i32: init_refusals5, refused m_init calls.
(func $m_init_refusals (export "m_init_refusals") (result i32) (i32.load offset=812 (global.get $HEAD0)))  ;; init_refusals5
;; m_across() -> i32: across5, elements born across the window's face.
(func $m_across (export "m_across") (result i32) (i32.load offset=816 (global.get $HEAD0)))  ;; across5
;; m_maxdeg() -> i32: maxdeg5, the most pair terms added to one molecule's force in one pass.
(func $m_maxdeg (export "m_maxdeg") (result i32) (i32.load offset=828 (global.get $HEAD0)))  ;; maxdeg5
;; m_steps() -> i64: steps5, steps taken.
(func $m_steps (export "m_steps") (result i64) (i64.load offset=672 (global.get $HEAD0)))  ;; steps5
;; m_fine() -> i64: fine5, pairs evaluated under a window (In and Live).
(func $m_fine (export "m_fine") (result i64) (i64.load offset=784 (global.get $HEAD0)))  ;; fine5
;; m_skip() -> i64: skip5, pairs not accumulated under a window (Skip and Out).
(func $m_skip (export "m_skip") (result i64) (i64.load offset=792 (global.get $HEAD0)))  ;; skip5
;; m_transitions() -> i64: trans5, molecules coarsened or refined.
(func $m_transitions (export "m_transitions") (result i64) (i64.load offset=800 (global.get $HEAD0)))  ;; trans5
;; m_closes() -> i64: closes5, boundaries closed.
(func $m_closes (export "m_closes") (result i64) (i64.load offset=680 (global.get $HEAD0)))  ;; closes5

;; m_cell(m), m_grp(m), m_coarse(m) -> i32 (export): molecule m's cell, element and coarse flag from
;; MOL5; 0 when m is not below n5.
(func $m_cell (export "m_cell") (param $m i32) (result i32)
  (if (result i32) (i32.lt_u (local.get $m) (i32.load offset=640 (global.get $HEAD0)))  ;; n5
    (then (i32.load offset=16 (call $m_mol (local.get $m))))
    (else (i32.const 0))))
(func $m_grp (export "m_grp") (param $m i32) (result i32)
  (if (result i32) (i32.lt_u (local.get $m) (i32.load offset=640 (global.get $HEAD0)))  ;; n5
    (then (i32.load offset=8 (call $m_mol (local.get $m))))
    (else (i32.const 0))))
(func $m_coarse (export "m_coarse") (param $m i32) (result i32)
  (if (result i32) (i32.lt_u (local.get $m) (i32.load offset=640 (global.get $HEAD0)))  ;; n5
    (then (i32.load offset=0 (call $m_mol (local.get $m))))
    (else (i32.const 0))))

;; m_state_digest() -> i64 (export): FNV-1a 64 over R5 [0, 72 n5) and then, continuing the same hash,
;; V5 [0, 72 n5) (SPEC_S5 section 6). With no scene, the offset basis.
(func $m_state_digest (export "m_state_digest") (result i64)
  (call $m_fnv_on
    (call $m_fnv (global.get $R5) (i32.mul (i32.load offset=640 (global.get $HEAD0)) (i32.const 72)))  ;; n5
    (global.get $V5)
    (i32.mul (i32.load offset=640 (global.get $HEAD0)) (i32.const 72))))  ;; n5

;; m_marks_digest() -> i64 (export): FNV-1a 64 over MARKS5 [0, mark_count5 x 52) (SPEC_S5 section 6).
(func $m_marks_digest (export "m_marks_digest") (result i64)
  (call $m_fnv (global.get $MARKS5) (i32.mul (i32.load offset=824 (global.get $HEAD0)) (i32.const 52))))  ;; mark_count5
