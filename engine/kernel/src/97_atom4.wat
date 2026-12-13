;; =====================================================================================================
;; 97_atom4.wat -- tier S4, the atom: hydrogen in a box.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Sixty-four hydrogen atoms sit in a box whose walls wrap around, like a video game screen where
;;   leaving one side brings you back on the other. Every pair of atoms pulls or pushes on each other
;;   by a curve that says how strong the pull is at each distance. Each step the atoms move a little and
;;   feel the pulls again. When two atoms stay stuck together long enough, the kernel calls them one
;;   molecule. A window looks at part of the box: what is inside is followed atom by atom, and what is
;;   outside is moved as whole things, each molecule as one, with every hand-over written in the ledger.
;;
;; WHY IT EXISTS.
;;   It carries ACUITY-B's banked scene (holon-render/examples/acuity_b.rs) inside the kernel and
;;   reprints its record: 974,848 pairs fine, 3,153,920 skipped, 56 transitions, work.acuity
;;   +8.048375e-3 Ha, drift 1.792e-4, rms 0.0176 bohr (S4_RESULTS.md). It is the first rung with many
;;   holons and a pair law, and it gives the fifth rule its atomic form: a composite is handed up
;;   whole or the request is refused. The stake is engine/SCAFFOLD.md section 14; the gates A1 to A8
;;   (gate4.mjs) read it, and A0 (tests/kernel4_ref.rs) holds the referee to Sim.
;;
;;   DECLARED here: curve slot 0, ACUITY-B's own curve (viewer/h2_potential.json, a fitted Morse
;;   PLACEHOLDER by its own provenance line); every mark drawn on slot 0 carries the DECLARED bit. The
;;   nuclei are S3's DECLARED table (a_init refuses an atom whose (Z, A) it does not hold). COMPUTED
;;   here: everything else. Slot 1 is the derived curve, holon_chem's STO-3G full CI H-H curve; the
;;   motion, the energies, the bonds, the composites, the coarsen and refine, the ledger and the marks
;;   are run by this fragment on whichever slot is carried. The kernel's own exponential replaces the
;;   host's: the kernel has no imports.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms stick together
;;   and make molecules. From far away, you only need a few facts about each one. Those few facts are
;;   what a read keeps." The coarse composite is that: outside the window a molecule keeps its place
;;   and its centre's velocity, and its inside motion is banked. The rung's live scene is drawn by the
;;   Rust crates holon-draw-ladder (scenes/micro/atoms.rs) and holon_draw_atoms, not by this fragment.
;;   Straight line step 7 (a thing is a pattern that closes: a pair is made one holon only after it
;;   stays bound for three boundaries with its energy closed to 1e-2 of the well). The rung sits above
;;   the tower.
;;
;; LEAN.
;;   none found that this fragment computes. The coarsen and refine make a tier boundary of the kind
;;   lean/CIRISHolon/Tiers.lean `closed_comp` stacks (a composite view closed at each boundary is
;;   closed); here gate A5 reads that boundary by numbers on this scene.
;;
;; SPEC.    engine/kernel/SPEC_S4.md sections 1 (the tables), 2 (memory), 3 (the law, the minimum image,
;;          the envelope), 4 (init), 5 (the step and the frame, the composite layer), 6 (exports), 7
;;          (marks); SPEC.md sections 6 (the ledger row) and 7 (the mark record).
;; REFEREE. engine/crates/holon-kernel-ref/src/atom4.rs, `Mirror<E>` with E = `exp_k` (`Mirror::kernel`);
;;          per function below. Mirror(f64::exp) equals holon-render's `Sim` by bits (gate A0). Bit for
;;          bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; pages 483 to 485; layout SPEC_S4 sections 1, 2).
;;   $CURVE4 0x1E30000, 2 slots x 0x2000 bytes, generated (98_table4.wat), read only. Per slot: K i32 @0
;;           (knots: 107, 192); flags i32 @4 (bit 0 DECLARED, slot 0 only); r_e f64 @8, d_e f64 @16 (the
;;           well's distance and depth); m f64 @24 (the atom mass, M_H = 1837.152 m_e); za i32 @32,
;;           zb i32 @36 (the pair the curve serves: 1, 1); r[k] f64 @128 + 8k; e[k] f64 @2176 + 8k
;;           (energy, zero at infinity); d[k] f64 @4224 + 8k (slope dE/dR). 2176 = 128 + 256 x 8.
;;   $EXP4   0x1E34000, 2112 bytes, generated, read only: INV @0, LN2HI @8, LN2LO @16, C2 to C5 @24 to
;;           @48 (see CONSTANTS); row j < 128 at 64 + 16j: T_j @0, Tlo_j @8, 2^(j/128) as a double-double.
;;   $ATOMS4 0x1E35000, 64 x 48: x, y, z, vx, vy, vz f64 (bohr; bohr per atomic time unit).
;;   $APAIR4 0x1E35C00, 64 x 24: the summed pair force fx, fy, fz on each atom (Ha per bohr).
;;   $RELV4  0x1E36200, 64 x 24: the bank, each coarse member's velocity relative to its composite.
;;   $FLAGS4 0x1E36800, 64 x 16: coarse i32 @0, coarse_prev @4, group @8 (row slot, -1 none), fine @12.
;;   $POS0   0x1E36C00, 64 x 24: positions at a_init.
;;   $REF4   0x1E37200, 64 x 24: positions at a_snapshot (kept across a_init).
;;   $TAKEN4 0x1E37800, 64 x 4: one i32 per atom, a scratch flag; its sense is set by each user.
;;   $READ4  0x1E38000, 2016 x 16: the pair reading, e_rel f64 @0, bonded i32 @8.
;;   $CAND4  0x1E40000, 2016 x 32: per pair e_prev f64 @0, defect f64 @8, row i32 @16, dwell_b @20,
;;           dwell_u @24, has_prev @28.
;;   $ROWS4  0x1E50000, 64 x 48: the composite rows, alive i32 @0, m0 @4, m1 @8, e_bond f64 @16,
;;           defect @24, peak @32, defect0 @40.
;;   $ELIG4  0x1E51000, 2016 x 4: pair indices eligible to bond, then sorted.
;;   $MARKS4 0x1E54000, 128 x 52: the mark records (SPEC.md section 7).
;;   2016 = 64 x 63 / 2 pairs. Pair k is (i, j), i < j, i outer and j inner.
;;   Header (base 0, as in 00_memory.wat): n4 @320 i32 (0 no scene), curve4 @324 i32, dt4 @328 f64,
;;   m4 @336, L4 @344 (box edge), steps4 @352 i64, frame4 @360 i64, framed4 @368 i32, mark_count4
;;   @372 i32, live4 @376 i32, fcx fcy fcz fhalf @384 to @408 f64, e_kin4 @416, e_pair4 @424, work4
;;   @432, fine4 @440 i64, skip4 @448 i64, trans4 @456 i64, refusals4 @464 i32, init_refusals4 @468
;;   i32, p0x p0y p0z @472 to @488, mom_peak4 @496, l0_4 @504, drift_peak4 @512, ref_peak4 @520, lo_a
;;   @528, lo_b @536, hi_a @544, hi_b @552, lo_lin @560 i32, hi_lin @564 i32, dt_ref4 @568, e_rel_max4
;;   @576, k_env4 @584. The header block is 320 to 592, 272 bytes.
;;   Read but owned by others: S3's table $NUC3 (95_nucleus3.wat, 96_table3n.wat); S0's ledger_count
;;   @60 and the shared ledger $LEDGER (SPEC.md section 6), 256 rows x 32 bytes: t i64 @0, tier i32 @8,
;;   dir i32 @12, quantity f64 @16, price f64 @24.
;;
;; CALLS.     nothing outside this fragment. Reads globals $NUC3 $LEDGER $CURVE4 $EXP4 and the S4 bases.
;; CALLED BY. b0_loop1.wat: $a_exp (in $l1_map).
;; EXPORTS.   a_exp, a_boot, a_init, a_set_frame, a_frame, a_peak, a_snapshot, a_rms, a_ref_peak, a_dt,
;;            a_d_e, a_e_kin, a_e_pair, a_work, a_drift_peak, a_mom_peak, a_mom_bound, a_n, a_live,
;;            a_refusals, a_init_refusals, a_steps, a_fine, a_skip, a_transitions, a_atoms_digest,
;;            a_marks_digest.
;; CERTIFIED. engine/kernel/S4_RESULTS.md (A0 to A8 PASS, plants 15 of 15); pins4.json (shape
;;            PINS4_SHAPE.md) and pins4.sha256; gate4.mjs (scripts acuity4(0), acuity4(1), fence4,
;;            sweep4 of SPEC_S4 section 9); plants4.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gates compare bits. Every formula runs in SPEC_S4's grouping: a*b is one multiply, a + b one
;;   add, left to right unless bracketed. Every sum runs in index order from +0.0 (atoms 0 to n-1;
;;   pairs i outer, j inner; members ascending; knots 0 to K-1; row slots 0 to 63). The minimum image
;;   rounds half away from zero (Rust's round), never f64.nearest. The exponential runs SPEC_S4 section
;;   3's operations in order. The step runs refresh, kick, drift and wrap, forces, kick, energy, count,
;;   drift. The force on atom i is added before the reaction on atom j, axis x, y, z. The composite
;;   layer runs its three phases in order, and the bond sort is a selection sort with strict less-than.
;;   f64.max and f64.min propagate NaN where Rust's do not, so a NaN on carried state is a gate failure.
;;
;; CONSTANTS.
;;   Bits of the exponential, in EXP4 (SPEC_S4 section 1; atom4.rs `INV_BITS` and its neighbours):
;;     INV   0x1.71547652b82fep7 = 184.6649652337873, nearest 128 / ln 2.
;;     LN2HI 0x1.62e42fefa0000p-8 = ln 2 / 128 to 36 significant bits, so kd x LN2HI is exact for
;;           |kd| < 2^17; every kd the law reaches is below 130,929.
;;     LN2LO 0x1.cf79abc9e3b3ap-47, the rest of ln 2 / 128.
;;     C2..C5 0.5, 1.0/6.0, 1.0/24.0, 1.0/120.0 (each one f64 division): the Taylor terms of e^r - 1
;;           from r^2. On |r| <= ln 2 / 256 = 2.71e-3 the dropped r^6/720 is 0.005 ulp (SCAFFOLD.md 14).
;;   -708.0, 709.0  the exponential's ends: at x = -708 the scale exponent e is -1022, the least normal
;;           double, so below it the result is taken as 0.0; above 709 the kernel traps.
;;   1023, 52  the f64 exponent bias and the mantissa's width: (e + 1023) shifted left 52 is 2^e.
;;   0x1.921fb54442d18p2 = 6.283185307179586, nearest 2 pi (tau): one full turn.
;;   64.0    steps a frame; and tau / 64, the largest turn one step takes at the stiffest wall
;;           (hold_exactness, clock.rs:251); and dt_ref4's divisor.
;;   0.9, 1e-4, 200, 80  the inner turning point: shrink by 0.9 up to 200 times, stop below 1e-4 bohr,
;;           then 80 bisections (table.rs:446).
;;   2.0, 1.5, 200.0, 64, 80  the outer turning point: start at twice r, grow by 1.5 up to 64 times,
;;           give up past 200 bohr, then 80 bisections (table.rs:520).
;;   20      the most halvings of dt (SPEC_S4 section 3).
;;   1e-9    the least pair distance used (bohr), so S / r stays finite; and the step back from each
;;           knot where the envelope reads the curvature on the knot's left side.
;;   3, 255, 1e-2  the composite layer's DWELL_K, the dwell counts' ceiling, CLOSURE_DEFECT_MAX
;;           (holon.rs:307).
;;   0x1p-52 = 2.220446049250313e-16, the f64 epsilon; 8.0 and 1e-12, the momentum bound's factor and
;;           floor (sim.rs:1647).
;;   0x53415421  the seed of ACUITY-B's generator (the ASCII bytes "SAT!").
;;   6364136223846793005, 1442695040888963407  the generator's multiplier and increment, Knuth's MMIX
;;           linear congruential constants (wrapping u64).
;;   9007199254740992.0 = 2^53: the top 53 bits of the state over 2^53, a uniform number in [0, 1).
;;   2e-3    the seeded velocities' size (bohr per atomic time unit): v = 2e-3 (2u - 1).
;;   40.0, 10.0, 0.5, 4, 16  the box edge and the lattice spacing (bohr); the half-cell offset; the
;;           4 x 4 x 4 lattice's index split, x = i mod 4, y = (i / 4) mod 4, z = i / 16.
;;   19.25, 20.75, 20.0, 1e-3  scene 1: two atoms 1.5 bohr apart, closing at 1e-3 each way.
;;   64 (n4, rows, slots), 2016 (pairs), 128 (marks), 256 (ledger rows), 48, 24, 16, 4, 52 (entry
;;           sizes); region byte counts at their first use; 13, the shift by 0x2000, one curve slot.
;;   7, 255  a mark's kind byte (Sphere) and each rgba byte (opaque white).
;;   1, 2, 3, 4  ledger dirs: 1 coarsen, 2 refine, 3 the force pass's In and Out pairs, 4 both kinds of
;;           transition in one refresh; tier 4.
;;   0xcbf29ce484222325, 0x100000001b3  the FNV-1a 64 offset basis and prime.
;; =====================================================================================================

;; Four mutable globals. $gU, $gS, $gC: the results of $a_eval (the energy U in Ha, the slope S = dU/dr
;; in Ha per bohr, the curvature C = d2U/dr2), so one call returns three values. $a_st: the state of
;; ACUITY-B's generator ($a_lcg), seeded by a_init.
(global $gU (mut f64) (f64.const 0.0))
(global $gS (mut f64) (f64.const 0.0))
(global $gC (mut f64) (f64.const 0.0))
(global $a_st (mut i64) (i64.const 0))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $a_zero(p, n): zero n bytes from byte address p, eight at a time (n a multiple of 8). No result.
;;   p: the start, used as the moving pointer. n: bytes. Writes [p, p + n). Reads nothing.
(func $a_zero (param $p i32) (param $n i32)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (local.get $n)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
      (i64.store (local.get $p) (i64.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $l))))

;; $a_atom(i) -> i32: atom i's record in $ATOMS4, $ATOMS4 + 48 i (six f64). Reads and writes nothing.
(func $a_atom (param $i i32) (result i32)
  (i32.add (global.get $ATOMS4) (i32.mul (local.get $i) (i32.const 48))))

;; $a_fl(i) -> i32: atom i's flags in $FLAGS4, $FLAGS4 + 16 i (shift by 4).
(func $a_fl (param $i i32) (result i32)
  (i32.add (global.get $FLAGS4) (i32.shl (local.get $i) (i32.const 4))))

;; $a_tk(i) -> i32: atom i's scratch flag in $TAKEN4, $TAKEN4 + 4 i (shift by 2).
(func $a_tk (param $i i32) (result i32)
  (i32.add (global.get $TAKEN4) (i32.shl (local.get $i) (i32.const 2))))

;; $a_slot() -> i32: the carried curve slot, $CURVE4 + curve4 x 0x2000 (shift by 13). Reads curve4 @324.
(func $a_slot (result i32)
  (i32.add (global.get $CURVE4) (i32.shl (i32.load offset=324 (i32.const 0)) (i32.const 13))))

;; $a_fnv(p, len) -> i64: FNV-1a 64 over the bytes [p, p + len), in address order (referee
;; `nucleus3::fnv_bytes`): h <- (h xor byte) x 0x100000001b3, wrapping, from 0xcbf29ce484222325.
;;   p: start address, used as the moving pointer. len: bytes. Reads memory only.
(func $a_fnv (param $p i32) (param $len i32) (result i64)
  (local $h i64) (local $e i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $e (i32.add (local.get $p) (local.get $len)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; $a_post(t, dir, q, price): write one tier-4 ledger row (SPEC_S4 sections 2 and 5, SPEC.md section 6;
;; referee `Mirror::ledger_post`).
;;   t: steps4 at the post. dir: 1 coarsen, 2 refine, 3 the force pass, 4 both transitions.
;;   q: the energy moved, Ha. price: a count (atoms handed over, or In and Out pairs).
;; Reads ledger_count @60. Writes one $LEDGER row, then ledger_count.
;; Must not break: a post at 256 rows executes unreachable (the referee asserts no script reaches it);
;; the count is stored last.
(func $a_post (param $t i64) (param $dir i32) (param $q f64) (param $price f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (unreachable)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (local.get $t))  ;; t
  (i32.store offset=8 (local.get $row) (i32.const 4))  ;; tier 4
  (i32.store offset=12 (local.get $row) (local.get $dir))  ;; dir
  (f64.store offset=16 (local.get $row) (local.get $q))  ;; quantity
  (f64.store offset=24 (local.get $row) (local.get $price))  ;; price
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))  ;; ledger_count

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 3: the exponential

;; $a_exp(x) -> f64 (export "a_exp"): e^x, the kernel's own exponential (SPEC_S4 section 3; referee
;; `exp_k`). Why its own: the kernel has no imports, and the host's exp differs by host; this routine
;; has one Rust mirror, so its bits are the mirror's. It differs from the host's exp at 3 of 4,100
;; sweep arguments, by 1 ulp at most (S4_RESULTS.md, gate A2). The method is table-driven, fdlibm's
;; shape: write x = (k ln 2) / 128 + r with |r| <= ln 2 / 256; then e^x = 2^(k >> 7) x 2^((k & 127)/128)
;; x e^r, the middle factor from the 128-row table as a double-double, e^r - 1 by a degree-5 polynomial.
;;   x: the exponent, no unit. x <= -708.0 gives 0.0; x > 709.0 executes unreachable; a NaN passes both
;;      tests and traps at the truncation to i64 (no caller passes one).
;; Result: e^x. Reads $EXP4. Writes nothing.
;; Must not break: kd by f64.nearest (Rust's round_ties_even); r = (x - kd LN2HI) - kd LN2LO; the
;; polynomial nested as written; y = T + ((T p) + Tlo); one multiply by 2^e last.
(func $a_exp (export "a_exp") (param $x f64) (result f64)
  (local $kd f64) (local $ki i64) (local $r f64) (local $p f64) (local $j i32) (local $e i64)
  (local $row i32) (local $t f64) (local $y f64)
  (if (f64.le (local.get $x) (f64.const -708.0)) (then (return (f64.const 0.0))))
  (if (f64.gt (local.get $x) (f64.const 709.0)) (then (unreachable)))
  ;; kd = nearest(x INV), ties to even; ki = kd as i64 (exact, |kd| < 2^17)
  (local.set $kd (f64.nearest (f64.mul (local.get $x) (f64.load (global.get $EXP4)))))
  (local.set $ki (i64.trunc_f64_s (local.get $kd)))
  ;; r = (x - kd LN2HI) - kd LN2LO: x less kd steps of ln 2 / 128, in two exact-then-rounded parts
  (local.set $r
    (f64.sub
      (f64.sub (local.get $x) (f64.mul (local.get $kd) (f64.load offset=8 (global.get $EXP4))))
      (f64.mul (local.get $kd) (f64.load offset=16 (global.get $EXP4)))))
  ;; j = ki & 127, the table row; e = ki >> 7, arithmetic, the power of two
  (local.set $j (i32.wrap_i64 (i64.and (local.get $ki) (i64.const 127))))
  (local.set $e (i64.shr_s (local.get $ki) (i64.const 7)))
  ;; p = r + (r*r) * (C2 + r*(C3 + r*(C4 + r*C5)))
  (local.set $p
    (f64.add (local.get $r)
      (f64.mul (f64.mul (local.get $r) (local.get $r))
        (f64.add (f64.load offset=24 (global.get $EXP4))
          (f64.mul (local.get $r)
            (f64.add (f64.load offset=32 (global.get $EXP4))
              (f64.mul (local.get $r)
                (f64.add (f64.load offset=40 (global.get $EXP4))
                  (f64.mul (local.get $r) (f64.load offset=48 (global.get $EXP4)))))))))))
  ;; the row of 2^(j/128): EXP4 + 64 + 16 j; T at @0, Tlo at @8
  (local.set $row
    (i32.add (global.get $EXP4) (i32.add (i32.const 64) (i32.shl (local.get $j) (i32.const 4)))))
  (local.set $t (f64.load (local.get $row)))
  ;; y = T + ((T*p) + Tlo)
  (local.set $y
    (f64.add (local.get $t)
      (f64.add (f64.mul (local.get $t) (local.get $p)) (f64.load offset=8 (local.get $row)))))
  ;; times 2^e, built as the bits (e + 1023) << 52; e is in [-1022, 1022] for x in (-708, 709]
  (f64.mul (local.get $y)
    (f64.reinterpret_i64
      (i64.shl (i64.add (local.get $e) (i64.const 1023)) (i64.const 52)))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 3: the law. $a_eval(r) leaves (U, S, C) in $gU, $gS, $gC, on the carried slot.

;; $a_eval(r): the pair law at distance r on the carried slot, U(r), S(r) = dU/dr, C(r) = d2U/dr2, left
;; in $gU, $gS, $gC (SPEC_S4 section 3, `table.rs:369` exactly; referee `Mirror::eval`).
;;   r: the distance in bohr, > 0.
;; Below the first knot and above the last, the tail: linear (lo_lin, hi_lin set) or the exponential
;; a e^(-b (r - r_k)) fitted to the end knot by $a_tails. Inside, the cubic Hermite spline on the
;; interval [r_i, r_i+1] found by binary search, with its first and second derivatives.
;; Reads the slot (K, r, e, d) and header lo_a @528, lo_b @536, hi_a @544, hi_b @552, lo_lin @560,
;; hi_lin @564. Writes $gU, $gS, $gC.
;; Must not break: every term in the grouping the comments write; S divides the e-terms' sum by h
;; before adding the d-terms; C divides by (h h) and by h apart, then adds.
(func $a_eval (param $r f64)
  (local $cb i32) (local $K i32) (local $lo i32) (local $hi i32) (local $mid i32)
  (local $rk f64) (local $dr f64) (local $ex f64) (local $v f64)
  (local $h f64) (local $t f64) (local $t2 f64) (local $t3 f64)
  (local $e0 f64) (local $e1 f64) (local $d0 f64) (local $d1 f64)
  (local $rr i32) (local $ee i32) (local $dd i32) (local $kl i32)
  (local $h00 f64) (local $h10 f64) (local $h01 f64) (local $h11 f64)
  (local $g00 f64) (local $g10 f64) (local $g01 f64) (local $g11 f64)
  (local $c00 f64) (local $c10 f64) (local $c01 f64) (local $c11 f64)
  ;; cb: the slot's base; K its knot count; kl = K - 1, the last knot; rk = r[0] first
  (local.set $cb (call $a_slot))
  (local.set $K (i32.load (local.get $cb)))
  (local.set $kl (i32.sub (local.get $K) (i32.const 1)))
  (local.set $rk (f64.load offset=128 (local.get $cb)))
  ;; the low tail: r <= r[0]
  (if (f64.le (local.get $r) (local.get $rk))
    (then
      (local.set $dr (f64.sub (local.get $r) (local.get $rk)))
      ;; lo_lin set: the straight line through knot 0, U = e[0] + d[0] dr, S = d[0], C = 0
      (if (i32.load offset=560 (i32.const 0))
        (then
          (global.set $gU
            (f64.add (f64.load offset=2176 (local.get $cb))
                     (f64.mul (f64.load offset=4224 (local.get $cb)) (local.get $dr))))
          (global.set $gS (f64.load offset=4224 (local.get $cb)))
          (global.set $gC (f64.const 0.0)))
        (else
          ;; the exponential tail v = lo_a e^(-lo_b dr): U = v, S = (-lo_b) v, C = (lo_b lo_b) v
          (local.set $ex
            (call $a_exp (f64.mul (f64.neg (f64.load offset=536 (i32.const 0))) (local.get $dr))))
          (local.set $v (f64.mul (f64.load offset=528 (i32.const 0)) (local.get $ex)))
          (global.set $gU (local.get $v))
          (global.set $gS (f64.mul (f64.neg (f64.load offset=536 (i32.const 0))) (local.get $v)))
          (global.set $gC
            (f64.mul (f64.mul (f64.load offset=536 (i32.const 0)) (f64.load offset=536 (i32.const 0)))
                     (local.get $v)))))
      (return)))
  ;; the high tail: r >= r[K-1]
  ;; rk = r[K-1], at slot + 128 + 8 (K-1)
  (local.set $rk
    (f64.load offset=128 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3)))))
  (if (f64.ge (local.get $r) (local.get $rk))
    (then
      (local.set $dr (f64.sub (local.get $r) (local.get $rk)))
      ;; hi_lin set: the straight line through knot K-1; else the exponential tail with hi_a, hi_b
      (if (i32.load offset=564 (i32.const 0))
        (then
          (global.set $gU
            (f64.add (f64.load offset=2176 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3))))
                     (f64.mul
                       (f64.load offset=4224 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3))))
                       (local.get $dr))))
          (global.set $gS
            (f64.load offset=4224 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3)))))
          (global.set $gC (f64.const 0.0)))
        (else
          (local.set $ex
            (call $a_exp (f64.mul (f64.neg (f64.load offset=552 (i32.const 0))) (local.get $dr))))
          (local.set $v (f64.mul (f64.load offset=544 (i32.const 0)) (local.get $ex)))
          (global.set $gU (local.get $v))
          (global.set $gS (f64.mul (f64.neg (f64.load offset=552 (i32.const 0))) (local.get $v)))
          (global.set $gC
            (f64.mul (f64.mul (f64.load offset=552 (i32.const 0)) (f64.load offset=552 (i32.const 0)))
                     (local.get $v)))))
      (return)))
  ;; inside: binary search, lo = 0, hi = K-1
  (local.set $lo (i32.const 0))
  (local.set $hi (local.get $kl))
  (block $bd
    (loop $bl
      (br_if $bd (i32.le_s (i32.sub (local.get $hi) (local.get $lo)) (i32.const 1)))
      (local.set $mid (i32.shr_u (i32.add (local.get $lo) (local.get $hi)) (i32.const 1)))
      (if (f64.lt (local.get $r)
            (f64.load offset=128 (i32.add (local.get $cb) (i32.shl (local.get $mid) (i32.const 3)))))
        (then (local.set $hi (local.get $mid)))
        (else (local.set $lo (local.get $mid))))
      (br $bl)))
  ;; the interval's knots: rr = &r[lo], ee = &e[lo], dd = &d[lo]; offset 8 reads knot lo + 1
  (local.set $rr (i32.add (local.get $cb) (i32.add (i32.const 128) (i32.shl (local.get $lo) (i32.const 3)))))
  (local.set $ee (i32.add (local.get $cb) (i32.add (i32.const 2176) (i32.shl (local.get $lo) (i32.const 3)))))
  (local.set $dd (i32.add (local.get $cb) (i32.add (i32.const 4224) (i32.shl (local.get $lo) (i32.const 3)))))
  (local.set $e0 (f64.load (local.get $ee)))
  (local.set $e1 (f64.load offset=8 (local.get $ee)))
  (local.set $d0 (f64.load (local.get $dd)))
  (local.set $d1 (f64.load offset=8 (local.get $dd)))
  ;; h = r[i+1] - r[i]; t = (r - r[i]) / h in [0, 1); t2 = t t; t3 = t2 t
  (local.set $h (f64.sub (f64.load offset=8 (local.get $rr)) (f64.load (local.get $rr))))
  (local.set $t (f64.div (f64.sub (local.get $r) (f64.load (local.get $rr))) (local.get $h)))
  (local.set $t2 (f64.mul (local.get $t) (local.get $t)))
  (local.set $t3 (f64.mul (local.get $t2) (local.get $t)))
  ;; h00 = (2 t3 - 3 t2) + 1 ; h10 = (t3 - 2 t2) + t ; h01 = (-2) t3 + 3 t2 ; h11 = t3 - t2
  (local.set $h00
    (f64.add (f64.sub (f64.mul (f64.const 2.0) (local.get $t3)) (f64.mul (f64.const 3.0) (local.get $t2)))
             (f64.const 1.0)))
  (local.set $h10
    (f64.add (f64.sub (local.get $t3) (f64.mul (f64.const 2.0) (local.get $t2))) (local.get $t)))
  (local.set $h01
    (f64.add (f64.mul (f64.const -2.0) (local.get $t3)) (f64.mul (f64.const 3.0) (local.get $t2))))
  (local.set $h11 (f64.sub (local.get $t3) (local.get $t2)))
  ;; U = ((h00 e0 + (h10 h) d0) + h01 e1) + (h11 h) d1
  ;; (the Hermite basis h00, h10, h01, h11 weights e0, d0 h, e1, d1 h)
  (global.set $gU
    (f64.add
      (f64.add
        (f64.add (f64.mul (local.get $h00) (local.get $e0))
                 (f64.mul (f64.mul (local.get $h10) (local.get $h)) (local.get $d0)))
        (f64.mul (local.get $h01) (local.get $e1)))
      (f64.mul (f64.mul (local.get $h11) (local.get $h)) (local.get $d1))))
  ;; g00 = 6 t2 - 6 t ; g10 = (3 t2 - 4 t) + 1 ; g01 = (-6) t2 + 6 t ; g11 = 3 t2 - 2 t
  ;; (the basis's first derivatives in t; dividing by h gives d/dr)
  (local.set $g00
    (f64.sub (f64.mul (f64.const 6.0) (local.get $t2)) (f64.mul (f64.const 6.0) (local.get $t))))
  (local.set $g10
    (f64.add (f64.sub (f64.mul (f64.const 3.0) (local.get $t2)) (f64.mul (f64.const 4.0) (local.get $t)))
             (f64.const 1.0)))
  (local.set $g01
    (f64.add (f64.mul (f64.const -6.0) (local.get $t2)) (f64.mul (f64.const 6.0) (local.get $t))))
  (local.set $g11
    (f64.sub (f64.mul (f64.const 3.0) (local.get $t2)) (f64.mul (f64.const 2.0) (local.get $t))))
  ;; S = (((g00 e0 + g01 e1)/h) + g10 d0) + g11 d1
  (global.set $gS
    (f64.add
      (f64.add
        (f64.div
          (f64.add (f64.mul (local.get $g00) (local.get $e0)) (f64.mul (local.get $g01) (local.get $e1)))
          (local.get $h))
        (f64.mul (local.get $g10) (local.get $d0)))
      (f64.mul (local.get $g11) (local.get $d1))))
  ;; c00 = 12 t - 6 ; c10 = 6 t - 4 ; c01 = (-12) t + 6 ; c11 = 6 t - 2
  ;; (the basis's second derivatives in t; dividing by h h gives d2/dr2)
  (local.set $c00 (f64.sub (f64.mul (f64.const 12.0) (local.get $t)) (f64.const 6.0)))
  (local.set $c10 (f64.sub (f64.mul (f64.const 6.0) (local.get $t)) (f64.const 4.0)))
  (local.set $c01 (f64.add (f64.mul (f64.const -12.0) (local.get $t)) (f64.const 6.0)))
  (local.set $c11 (f64.sub (f64.mul (f64.const 6.0) (local.get $t)) (f64.const 2.0)))
  ;; C = (c00 e0 + c01 e1)/(h h) + (c10 d0 + c11 d1)/h
  (global.set $gC
    (f64.add
      (f64.div
        (f64.add (f64.mul (local.get $c00) (local.get $e0)) (f64.mul (local.get $c01) (local.get $e1)))
        (f64.mul (local.get $h) (local.get $h)))
      (f64.div
        (f64.add (f64.mul (local.get $c10) (local.get $d0)) (f64.mul (local.get $c11) (local.get $d1)))
        (local.get $h)))))

;; $a_U(r) -> f64: the energy U(r) alone, Ha, by $a_eval (SPEC_S4 section 3). Writes $gU, $gS, $gC.
(func $a_U (param $r f64) (result f64)
  (call $a_eval (local.get $r))
  (global.get $gU))

;; $a_Cc(r) -> f64: the curvature C(r) alone, Ha per bohr squared, by $a_eval. Writes $gU, $gS, $gC.
(func $a_Cc (param $r f64) (result f64)
  (call $a_eval (local.get $r))
  (global.get $gC))

;; $a_ueff(rho, l2, mu) -> f64: the effective potential u(rho) = U(rho) + l2 / (((2 mu) rho) rho), Ha:
;; the pair's energy at distance rho with its angular momentum squared l2 held (SPEC_S4 section 5,
;; r_out; referee `Mirror::outer`).
;;   rho: distance, bohr. l2: angular momentum squared. mu: reduced mass, m_e.
;; Must not break: the denominator's grouping, ((2 mu) rho) rho.
(func $a_ueff (param $rho f64) (param $l2 f64) (param $mu f64) (result f64)
  (call $a_eval (local.get $rho))
  (f64.add (global.get $gU)
    (f64.div (local.get $l2)
      (f64.mul (f64.mul (f64.mul (f64.const 2.0) (local.get $mu)) (local.get $rho)) (local.get $rho)))))

;; $a_tails: fit the two tails at a_init, from the carried slot (SPEC_S4 section 3, build_extrapolations;
;; referee: the tails block of `Mirror::a_init`). At each end knot k: a = e[k], b = (-d[k]) / e[k], so
;; a e^(-b dr) meets the knot's value and slope. The tail is the exponential when |e[k]| > 0, b > 0
;; and b finite; else it is the straight line (lo_lin or hi_lin = 1).
;; Reads the slot's e and d at knots 0 and K-1. Writes lo_a @528, lo_b @536, hi_a @544, hi_b @552,
;; lo_lin @560, hi_lin @564 (lo_a, lo_b, hi_a, hi_b are written either way; a linear tail never reads them).
(func $a_tails
  (local $cb i32) (local $kl i32) (local $e f64) (local $d f64) (local $b f64)
  (local.set $cb (call $a_slot))
  (local.set $kl (i32.sub (i32.load (local.get $cb)) (i32.const 1)))
  ;; low: knot 0
  (local.set $e (f64.load offset=2176 (local.get $cb)))
  (local.set $d (f64.load offset=4224 (local.get $cb)))
  (local.set $b (f64.div (f64.neg (local.get $d)) (local.get $e)))
  (f64.store offset=528 (i32.const 0) (local.get $e))  ;; lo_a
  (f64.store offset=536 (i32.const 0) (local.get $b))  ;; lo_b
  ;; lo_lin = not (|e| > 0 and b > 0 and |b| < inf); a NaN b fails both tests and gives the line
  (i32.store offset=560 (i32.const 0)
    (i32.eqz
      (i32.and
        (i32.and (f64.gt (f64.abs (local.get $e)) (f64.const 0.0)) (f64.gt (local.get $b) (f64.const 0.0)))
        (f64.lt (f64.abs (local.get $b)) (f64.const inf)))))
  ;; high: knot K-1
  (local.set $e (f64.load offset=2176 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3)))))
  (local.set $d (f64.load offset=4224 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3)))))
  (local.set $b (f64.div (f64.neg (local.get $d)) (local.get $e)))
  (f64.store offset=544 (i32.const 0) (local.get $e))  ;; hi_a
  (f64.store offset=552 (i32.const 0) (local.get $b))  ;; hi_b
  (i32.store offset=564 (i32.const 0)
    (i32.eqz
      (i32.and
        (i32.and (f64.gt (f64.abs (local.get $e)) (f64.const 0.0)) (f64.gt (local.get $b) (f64.const 0.0)))
        (f64.lt (f64.abs (local.get $b)) (f64.const inf))))))

;; $a_d1(a, b) -> f64: the minimum image on one axis, the shortest signed step from a to b on the
;; wrapped box (SPEC_S4 section 3; referee `Mirror::delta1`), bohr.
;;   a, b: coordinates, bohr. Reads L4 @344.
;; d = b - a; q = d / L4; rq = q rounded half away from zero, as t = trunc(q), s = q - t, then t + 1 if
;; s >= 0.5, t - 1 if s <= -0.5, else t; d - L4 rq.
;; Must not break: the rounding is Rust's round, NOT f64.nearest. At the start 1,184 of the 2,016 pairs
;; sit at exactly half a box on some axis, so the rule decides their direction (SCAFFOLD.md 14, P1).
(func $a_d1 (param $a f64) (param $b f64) (result f64)
  (local $d f64) (local $q f64) (local $t f64) (local $s f64) (local $rq f64)
  (local.set $d (f64.sub (local.get $b) (local.get $a)))
  (local.set $q (f64.div (local.get $d) (f64.load offset=344 (i32.const 0))))
  (local.set $t (f64.trunc (local.get $q)))
  (local.set $s (f64.sub (local.get $q) (local.get $t)))
  (local.set $rq
    (if (result f64) (f64.ge (local.get $s) (f64.const 0.5))
      (then (f64.add (local.get $t) (f64.const 1.0)))
      (else
        (if (result f64) (f64.le (local.get $s) (f64.const -0.5))
          (then (f64.sub (local.get $t) (f64.const 1.0)))
          (else (local.get $t))))))
  (f64.sub (local.get $d) (f64.mul (f64.load offset=344 (i32.const 0)) (local.get $rq))))

;; $a_wrap(x) -> f64: put one coordinate back in the box [0, L4) (SPEC_S4 section 3; referee
;; `Mirror::wrap1`): while x >= L4 subtract L4, then while x < 0 add L4. Reads L4 @344.
(func $a_wrap (param $x f64) (result f64)
  (block $u
    (loop $l
      (br_if $u (i32.eqz (f64.ge (local.get $x) (f64.load offset=344 (i32.const 0)))))
      (local.set $x (f64.sub (local.get $x) (f64.load offset=344 (i32.const 0))))
      (br $l)))
  (block $v
    (loop $m
      (br_if $v (i32.eqz (f64.lt (local.get $x) (f64.const 0.0))))
      (local.set $x (f64.add (local.get $x) (f64.load offset=344 (i32.const 0))))
      (br $m)))
  (local.get $x))

;; $a_inside(p) -> i32: 1 if the point of three f64 at p lies in the window, |p_x - fcx| <= fhalf and
;; the same on y and z (SPEC_S4 section 5; referee `Mirror::inside`). Reads fcx @384, fcy @392,
;; fcz @400, fhalf @408. The box is closed: a point on its face is inside.
(func $a_inside (param $p i32) (result i32)
  (i32.and
    (i32.and
      (f64.le (f64.abs (f64.sub (f64.load (local.get $p)) (f64.load offset=384 (i32.const 0))))
              (f64.load offset=408 (i32.const 0)))
      (f64.le (f64.abs (f64.sub (f64.load offset=8 (local.get $p)) (f64.load offset=392 (i32.const 0))))
              (f64.load offset=408 (i32.const 0))))
    (f64.le (f64.abs (f64.sub (f64.load offset=16 (local.get $p)) (f64.load offset=400 (i32.const 0))))
            (f64.load offset=408 (i32.const 0)))))

;; $a_kin() -> f64: the kinetic energy, Ha, sum over atoms i = 0..n4-1 from +0.0 of
;; (0.5 m4) ((vx vx + vy vy) + vz vz) (SPEC_S4 section 5; referee `Mirror::a_kin`).
;; Reads n4, m4 and $ATOMS4. Must not break: the factor 0.5 m4 is formed once, before the sum.
(func $a_kin (result f64)
  (local $i i32) (local $p i32) (local $s f64) (local $c f64) (local $n i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $c (f64.mul (f64.const 0.5) (f64.load offset=336 (i32.const 0))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (local.set $s
        (f64.add (local.get $s)
          (f64.mul (local.get $c)
            (f64.add
              (f64.add
                (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))
                (f64.mul (f64.load offset=32 (local.get $p)) (f64.load offset=32 (local.get $p))))
              (f64.mul (f64.load offset=40 (local.get $p)) (f64.load offset=40 (local.get $p)))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.get $s))

;; $a_mom_ax(ax) -> f64: the total momentum on one axis, sum over atoms i = 0..n4-1 from +0.0 of m4 v
;; (SPEC_S4 section 5, $a_mom; referee `Mirror::a_mom`).
;;   ax: 0, 1, 2 for x, y, z; the velocity is at offset 24 + 8 ax. Reads n4, m4 and $ATOMS4.
(func $a_mom_ax (param $ax i32) (result f64)
  (local $i i32) (local $s f64) (local $n i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $s
        (f64.add (local.get $s)
          (f64.mul (f64.load offset=336 (i32.const 0))
            (f64.load offset=24
              (i32.add (call $a_atom (local.get $i)) (i32.shl (local.get $ax) (i32.const 3)))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.get $s))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: $a_forces -- the pair sum, the three kinds under the frame, and the post

;; $a_forces: the pair sum (SPEC_S4 section 5; referee `Mirror::a_forces` and `Mirror::accumulate`).
;; For every pair (i, j), i outer and j inner: the minimum image (dx, dy, dz), r = max(sqrt((dx dx +
;; dy dy) + dz dz), 1e-9), then the pair's energy goes into e_pair4 and its force g (dx, dy, dz) with
;; g = S / r onto atom i and its reaction onto atom j.
;; Under a window (framed4) each pair has a kind, from now = both atoms coarse and was = both were
;; coarse at the last pass: Skip (now and was) is not evaluated, skip4 + 1; Out (now, not was) adds U
;; to pe_out, skip4 + 1; In (not now, was) is accumulated and adds U to pe_in, fine4 + 1; Live is
;; accumulated, fine4 + 1. Unframed: every pair accumulated, nothing counted.
;; Framed, after the loop: work4 + (pe_in - pe_out); if the pass had In or Out pairs, post (steps4,
;; dir 3, pe_in - pe_out, their count); then coarse_prev <- coarse.
;; Reads n4, framed4, $ATOMS4, $FLAGS4, the slot. Writes $APAIR4, e_pair4 @424, work4 @432, fine4 @440,
;; skip4 @448, coarse_prev, one ledger row.
;; Must not break: the pair order; e_pair4 summed from +0.0 in pair order; per pair the three adds on
;; i, then the three subtracts on j; Out adds U without evaluating the force.
(func $a_forces
  (local $n i32) (local $i i32) (local $j i32) (local $pi i32) (local $pj i32) (local $qi i32) (local $qj i32)
  (local $fr i32) (local $now i32) (local $was i32) (local $acc i32) (local $in i32) (local $cnt i32)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $r f64) (local $g f64)
  (local $fx f64) (local $fy f64) (local $fz f64)
  (local $pein f64) (local $peout f64) (local $ep f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $fr (i32.load offset=368 (i32.const 0)))
  ;; APAIR4 to 0.0: 1536 bytes = 64 atoms x 24. e_pair, pe_in, pe_out, cnt start at zero (locals).
  (call $a_zero (global.get $APAIR4) (i32.const 1536))
  (block $od
    ;; one pass of the outer loop: atom i, then every j from i + 1
    (loop $ol
      (br_if $od (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $pi (call $a_atom (local.get $i)))
      (local.set $qi (i32.add (global.get $APAIR4) (i32.mul (local.get $i) (i32.const 24))))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_u (local.get $j) (local.get $n)))
          (local.set $pj (call $a_atom (local.get $j)))
          (local.set $qj (i32.add (global.get $APAIR4) (i32.mul (local.get $j) (i32.const 24))))
          ;; the minimum image from atom i to atom j, per axis
          (local.set $dx (call $a_d1 (f64.load (local.get $pi)) (f64.load (local.get $pj))))
          (local.set $dy (call $a_d1 (f64.load offset=8 (local.get $pi)) (f64.load offset=8 (local.get $pj))))
          (local.set $dz (call $a_d1 (f64.load offset=16 (local.get $pi)) (f64.load offset=16 (local.get $pj))))
          (local.set $r
            (f64.max
              (f64.sqrt
                (f64.add
                  (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                  (f64.mul (local.get $dz) (local.get $dz))))
              (f64.const 1e-9)))
          ;; the kind: acc says the pair is accumulated, in says it is an In pair
          (local.set $acc (i32.const 1))
          (local.set $in (i32.const 0))
          (if (local.get $fr)
            (then
              (local.set $now
                (i32.and (i32.load (call $a_fl (local.get $i))) (i32.load (call $a_fl (local.get $j)))))
              (local.set $was
                (i32.and (i32.load offset=4 (call $a_fl (local.get $i)))
                         (i32.load offset=4 (call $a_fl (local.get $j)))))
              ;; both coarse now: Skip or Out, not accumulated, counted skipped
              (if (local.get $now)
                (then
                  (local.set $acc (i32.const 0))
                  (i64.store offset=448 (i32.const 0)
                    (i64.add (i64.load offset=448 (i32.const 0)) (i64.const 1)))
                  (if (i32.eqz (local.get $was))
                    (then
                      (local.set $peout (f64.add (local.get $peout) (call $a_U (local.get $r))))
                      (local.set $cnt (i32.add (local.get $cnt) (i32.const 1))))))
                ;; not both coarse now: counted fine; In if both were coarse
                (else
                  (i64.store offset=440 (i32.const 0)
                    (i64.add (i64.load offset=440 (i32.const 0)) (i64.const 1)))
                  (if (local.get $was)
                    (then
                      (local.set $in (i32.const 1))
                      (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))))))))
          ;; accumulate: (U, S) by $a_eval; e_pair + U; pe_in + U for an In pair; g = S / r
          (if (local.get $acc)
            (then
              (call $a_eval (local.get $r))
              (local.set $ep (f64.add (local.get $ep) (global.get $gU)))
              (if (local.get $in)
                (then (local.set $pein (f64.add (local.get $pein) (global.get $gU)))))
              (local.set $g (f64.div (global.get $gS) (local.get $r)))
              (local.set $fx (f64.mul (local.get $g) (local.get $dx)))
              (local.set $fy (f64.mul (local.get $g) (local.get $dy)))
              (local.set $fz (f64.mul (local.get $g) (local.get $dz)))
              ;; atom i takes f, then atom j takes minus f, axis x, y, z
              (f64.store (local.get $qi) (f64.add (f64.load (local.get $qi)) (local.get $fx)))
              (f64.store offset=8 (local.get $qi) (f64.add (f64.load offset=8 (local.get $qi)) (local.get $fy)))
              (f64.store offset=16 (local.get $qi) (f64.add (f64.load offset=16 (local.get $qi)) (local.get $fz)))
              (f64.store (local.get $qj) (f64.sub (f64.load (local.get $qj)) (local.get $fx)))
              (f64.store offset=8 (local.get $qj) (f64.sub (f64.load offset=8 (local.get $qj)) (local.get $fy)))
              (f64.store offset=16 (local.get $qj) (f64.sub (f64.load offset=16 (local.get $qj)) (local.get $fz)))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jl)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ol)))
  ;; e_pair4: the sum over the accumulated pairs
  (f64.store offset=424 (i32.const 0) (local.get $ep))
  ;; framed: the energy handed across the window's face this pass goes to work4 and to the ledger
  (if (local.get $fr)
    (then
      (f64.store offset=432 (i32.const 0)
        (f64.add (f64.load offset=432 (i32.const 0)) (f64.sub (local.get $pein) (local.get $peout))))
      (if (local.get $cnt)
        (then
          (call $a_post (i64.load offset=352 (i32.const 0)) (i32.const 3)
            (f64.sub (local.get $pein) (local.get $peout))
            (f64.convert_i32_s (local.get $cnt)))))
      ;; coarse_prev <- coarse
      (local.set $i (i32.const 0))
      (block $cd
        (loop $cl
          (br_if $cd (i32.ge_u (local.get $i) (local.get $n)))
          (i32.store offset=4 (call $a_fl (local.get $i)) (i32.load (call $a_fl (local.get $i))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $cl))))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: the half kick. Fine or unframed: v += hk (f + 0.0). Coarse: the composite as one.

;; $a_kick: one half kick, v <- v + (dt / 2m) F (SPEC_S4 section 5, Kick; referee `Mirror::kick`).
;; Unframed, or a fine atom: per axis v + hk (f + 0.0), hk = (0.5 dt4) / m4. Framed, for each coarse
;; atom i ascending not done: its members are i alone (group -1) or every atom m ascending with
;; group[m] = group[i] and coarse[m]; F = sum of (f_m + 0.0) and mt = sum of m4, from +0.0 in member
;; order; a = ((0.5 dt4) / mt) F; every member v + a, done. A composite outside the window moves as
;; one object on its summed force.
;; Reads n4, framed4, dt4, m4, $APAIR4, $FLAGS4. Writes velocities in $ATOMS4; $TAKEN4 as done flags.
;; Must not break: f + 0.0 per force term (it turns a force of -0.0 into +0.0, as Sim's half kick
;; does); hk formed once; the member sums in ascending order; a's grouping ((0.5 dt4) / mt) F.
(func $a_kick
  (local $n i32) (local $i i32) (local $m i32) (local $g i32) (local $p i32) (local $q i32)
  (local $fr i32) (local $hk f64) (local $mt f64) (local $fx f64) (local $fy f64) (local $fz f64)
  (local $ax f64) (local $ay f64) (local $az f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $fr (i32.load offset=368 (i32.const 0)))
  ;; hk = (0.5 dt4) / m4
  (local.set $hk
    (f64.div (f64.mul (f64.const 0.5) (f64.load offset=328 (i32.const 0))) (f64.load offset=336 (i32.const 0))))
  ;; TAKEN4 here: 1 when atom i's composite has been kicked; 256 bytes = 64 x 4
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (block $c
        (local.set $p (call $a_atom (local.get $i)))
        (local.set $q (i32.add (global.get $APAIR4) (i32.mul (local.get $i) (i32.const 24))))
        ;; unframed or fine: the atom's own kick, then on to the next atom
        (if (i32.or (i32.eqz (local.get $fr)) (i32.eqz (i32.load (call $a_fl (local.get $i)))))
          (then
            (f64.store offset=24 (local.get $p)
              (f64.add (f64.load offset=24 (local.get $p))
                       (f64.mul (local.get $hk) (f64.add (f64.load (local.get $q)) (f64.const 0.0)))))
            (f64.store offset=32 (local.get $p)
              (f64.add (f64.load offset=32 (local.get $p))
                       (f64.mul (local.get $hk) (f64.add (f64.load offset=8 (local.get $q)) (f64.const 0.0)))))
            (f64.store offset=40 (local.get $p)
              (f64.add (f64.load offset=40 (local.get $p))
                       (f64.mul (local.get $hk) (f64.add (f64.load offset=16 (local.get $q)) (f64.const 0.0)))))
            (br $c)))
        ;; a coarse atom: skip if already done with its composite
        (br_if $c (i32.load (call $a_tk (local.get $i))))
        (local.set $g (i32.load offset=8 (call $a_fl (local.get $i))))
        (local.set $fx (f64.const 0.0))
        (local.set $fy (f64.const 0.0))
        (local.set $fz (f64.const 0.0))
        (local.set $mt (f64.const 0.0))
        ;; a lone coarse atom: its own force and mass
        (if (i32.lt_s (local.get $g) (i32.const 0))
          (then
            (local.set $fx (f64.add (local.get $fx) (f64.add (f64.load (local.get $q)) (f64.const 0.0))))
            (local.set $fy (f64.add (local.get $fy) (f64.add (f64.load offset=8 (local.get $q)) (f64.const 0.0))))
            (local.set $fz (f64.add (local.get $fz) (f64.add (f64.load offset=16 (local.get $q)) (f64.const 0.0))))
            (local.set $mt (f64.add (local.get $mt) (f64.load offset=336 (i32.const 0)))))
          (else
            ;; members: every atom m ascending with group[m] = g and coarse[m]
            (local.set $m (i32.const 0))
            (block $md
              (loop $ml
                (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
                (if (i32.and
                      (i32.eq (i32.load offset=8 (call $a_fl (local.get $m))) (local.get $g))
                      (i32.load (call $a_fl (local.get $m))))
                  (then
                    (local.set $q (i32.add (global.get $APAIR4) (i32.mul (local.get $m) (i32.const 24))))
                    (local.set $fx (f64.add (local.get $fx) (f64.add (f64.load (local.get $q)) (f64.const 0.0))))
                    (local.set $fy (f64.add (local.get $fy) (f64.add (f64.load offset=8 (local.get $q)) (f64.const 0.0))))
                    (local.set $fz (f64.add (local.get $fz) (f64.add (f64.load offset=16 (local.get $q)) (f64.const 0.0))))
                    (local.set $mt (f64.add (local.get $mt) (f64.load offset=336 (i32.const 0))))))
                (local.set $m (i32.add (local.get $m) (i32.const 1)))
                (br $ml)))))
        ;; a = ((0.5 dt4) / mt) F, per axis
        (local.set $ax (f64.mul (f64.div (f64.mul (f64.const 0.5) (f64.load offset=328 (i32.const 0))) (local.get $mt)) (local.get $fx)))
        (local.set $ay (f64.mul (f64.div (f64.mul (f64.const 0.5) (f64.load offset=328 (i32.const 0))) (local.get $mt)) (local.get $fy)))
        (local.set $az (f64.mul (f64.div (f64.mul (f64.const 0.5) (f64.load offset=328 (i32.const 0))) (local.get $mt)) (local.get $fz)))
        ;; every member takes a and is marked done
        (if (i32.lt_s (local.get $g) (i32.const 0))
          (then
            (local.set $p (call $a_atom (local.get $i)))
            (f64.store offset=24 (local.get $p) (f64.add (f64.load offset=24 (local.get $p)) (local.get $ax)))
            (f64.store offset=32 (local.get $p) (f64.add (f64.load offset=32 (local.get $p)) (local.get $ay)))
            (f64.store offset=40 (local.get $p) (f64.add (f64.load offset=40 (local.get $p)) (local.get $az)))
            (i32.store (call $a_tk (local.get $i)) (i32.const 1)))
          (else
            (local.set $m (i32.const 0))
            (block $nd
              (loop $nl
                (br_if $nd (i32.ge_u (local.get $m) (local.get $n)))
                (if (i32.and
                      (i32.eq (i32.load offset=8 (call $a_fl (local.get $m))) (local.get $g))
                      (i32.load (call $a_fl (local.get $m))))
                  (then
                    (local.set $p (call $a_atom (local.get $m)))
                    (f64.store offset=24 (local.get $p) (f64.add (f64.load offset=24 (local.get $p)) (local.get $ax)))
                    (f64.store offset=32 (local.get $p) (f64.add (f64.load offset=32 (local.get $p)) (local.get $ay)))
                    (f64.store offset=40 (local.get $p) (f64.add (f64.load offset=40 (local.get $p)) (local.get $az)))
                    (i32.store (call $a_tk (local.get $m)) (i32.const 1))))
                (local.set $m (i32.add (local.get $m) (i32.const 1)))
                (br $nl))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: $a_refresh -- coarsen and refine, closed or refused

;; $a_refresh: coarsen and refine under the window, closed or refused (SPEC_S4 section 5; referee
;; `Mirror::a_refresh`). An atom is fine when inside the window. A live row (a molecule) that the face
;; cuts, one member inside and one outside, is counted as a refusal (refusals4 + 1): the frame asked for
;; part of a composite, and a composite is handed up whole or not at all; then both its members are
;; made fine. Then for each atom i ascending not done, with its members (i alone, or the row's m0, m1):
;; COARSEN if it is outside and was fine: the members' centre velocity vc = P / mt with P = sum m4 v
;; and mt = sum m4 from +0.0; each member banks v - vc in RELV4 and takes vc. REFINE if it is inside and
;; was coarse: each member takes back v + RELV and the bank clears. If anything moved, e_kin4 is
;; recomputed, the energy change de goes to work4, trans4 counts the atoms, and one ledger row is
;; posted (dir 1 coarsen only, 2 refine only, 4 both; price the count).
;; Reads n4, the window, $ATOMS4, $ROWS4, $FLAGS4, e_kin4, e_pair4. Writes $FLAGS4 (fine, group,
;; coarse), velocities, $RELV4, refusals4 @464, e_kin4 @416, work4 @432, trans4 @456, one ledger row.
;; Must not break: before = e_kin4 + e_pair4 read before any member moves; de = (e_kin4 + e_pair4) -
;; before after; the member order m0 then m1.
(func $a_refresh
  (local $n i32) (local $i i32) (local $s i32) (local $rp i32) (local $m0 i32) (local $m1 i32)
  (local $f0 i32) (local $f1 i32) (local $g i32) (local $fi i32) (local $ci i32)
  (local $gc i32) (local $gf i32) (local $ma i32) (local $mb i32) (local $cm i32) (local $q i32)
  (local $mem i32) (local $p i32) (local $tc i32) (local $tf i32) (local $dir i32)
  (local $before f64) (local $px f64) (local $py f64) (local $pz f64) (local $mt f64)
  (local $vx f64) (local $vy f64) (local $vz f64) (local $de f64) (local $rv i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  ;; fine[i] = inside(p_i); group <- -1
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $i) (local.get $n)))
      (i32.store offset=12 (call $a_fl (local.get $i)) (call $a_inside (call $a_atom (local.get $i))))
      (i32.store offset=8 (call $a_fl (local.get $i)) (i32.const -1))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l1)))
  ;; the live rows: group, and the straddle rule
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $s) (i32.const 64)))
      (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $s) (i32.const 48))))
      (if (i32.load (local.get $rp))
        (then
          (local.set $m0 (i32.load offset=4 (local.get $rp)))
          (local.set $m1 (i32.load offset=8 (local.get $rp)))
          (i32.store offset=8 (call $a_fl (local.get $m0)) (local.get $s))
          (i32.store offset=8 (call $a_fl (local.get $m1)) (local.get $s))
          (local.set $f0 (i32.load offset=12 (call $a_fl (local.get $m0))))
          (local.set $f1 (i32.load offset=12 (call $a_fl (local.get $m1))))
          ;; THE STRADDLE RULE. Exactly one member inside: a refusal; either inside: both fine.
          (if (i32.ne (local.get $f0) (local.get $f1))
            (then
              (i32.store offset=464 (i32.const 0)
                (i32.add (i32.load offset=464 (i32.const 0)) (i32.const 1)))))
          (if (i32.or (local.get $f0) (local.get $f1))
            (then
              (i32.store offset=12 (call $a_fl (local.get $m0)) (i32.const 1))
              (i32.store offset=12 (call $a_fl (local.get $m1)) (i32.const 1))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l2)))
  ;; the energy before any hand-over; TAKEN4 here: 1 when atom i has been handled
  (local.set $before
    (f64.add (f64.load offset=416 (i32.const 0)) (f64.load offset=424 (i32.const 0))))
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (local.set $i (i32.const 0))
  (block $d3
    (loop $l3
      (br_if $d3 (i32.ge_u (local.get $i) (local.get $n)))
      (block $c
        (br_if $c (i32.load (call $a_tk (local.get $i))))
        (local.set $fi (i32.load offset=12 (call $a_fl (local.get $i))))
        (local.set $ci (i32.load (call $a_fl (local.get $i))))
        ;; gc: outside and fine now, so coarsen; gf: inside and coarse now, so refine; neither, done
        (local.set $gc (i32.and (i32.eqz (local.get $fi)) (i32.eqz (local.get $ci))))
        (local.set $gf (i32.and (local.get $fi) (local.get $ci)))
        (if (i32.eqz (i32.or (local.get $gc) (local.get $gf)))
          (then
            (i32.store (call $a_tk (local.get $i)) (i32.const 1))
            (br $c)))
        ;; members ma, mb and their count cm: the atom alone (1), or its row's m0, m1 (2)
        (local.set $g (i32.load offset=8 (call $a_fl (local.get $i))))
        (if (i32.lt_s (local.get $g) (i32.const 0))
          (then
            (local.set $ma (local.get $i))
            (local.set $mb (local.get $i))
            (local.set $cm (i32.const 1)))
          (else
            (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $g) (i32.const 48))))
            (local.set $ma (i32.load offset=4 (local.get $rp)))
            (local.set $mb (i32.load offset=8 (local.get $rp)))
            (local.set $cm (i32.const 2))))
        (if (local.get $gc)
          (then
            ;; COARSEN
            (local.set $px (f64.const 0.0))
            (local.set $py (f64.const 0.0))
            (local.set $pz (f64.const 0.0))
            (local.set $mt (f64.const 0.0))
            (local.set $q (i32.const 0))
            (block $qd
              (loop $ql
                (br_if $qd (i32.ge_u (local.get $q) (local.get $cm)))
                ;; member q: ma for q = 0, mb for q = 1
                (local.set $mem (select (local.get $ma) (local.get $mb) (i32.eqz (local.get $q))))
                (local.set $p (call $a_atom (local.get $mem)))
                (local.set $px (f64.add (local.get $px) (f64.mul (f64.load offset=336 (i32.const 0)) (f64.load offset=24 (local.get $p)))))
                (local.set $py (f64.add (local.get $py) (f64.mul (f64.load offset=336 (i32.const 0)) (f64.load offset=32 (local.get $p)))))
                (local.set $pz (f64.add (local.get $pz) (f64.mul (f64.load offset=336 (i32.const 0)) (f64.load offset=40 (local.get $p)))))
                (local.set $mt (f64.add (local.get $mt) (f64.load offset=336 (i32.const 0))))
                (local.set $q (i32.add (local.get $q) (i32.const 1)))
                (br $ql)))
            ;; vc = P / mt per axis
            (local.set $vx (f64.div (local.get $px) (local.get $mt)))
            (local.set $vy (f64.div (local.get $py) (local.get $mt)))
            (local.set $vz (f64.div (local.get $pz) (local.get $mt)))
            (local.set $q (i32.const 0))
            (block $rd
              (loop $rl
                (br_if $rd (i32.ge_u (local.get $q) (local.get $cm)))
                (local.set $mem (select (local.get $ma) (local.get $mb) (i32.eqz (local.get $q))))
                (local.set $p (call $a_atom (local.get $mem)))
                ;; THE BANK. RELV = v - vc; v = vc; coarse; done; one transition counted
                (local.set $rv (i32.add (global.get $RELV4) (i32.mul (local.get $mem) (i32.const 24))))
                (f64.store (local.get $rv) (f64.sub (f64.load offset=24 (local.get $p)) (local.get $vx)))
                (f64.store offset=8 (local.get $rv) (f64.sub (f64.load offset=32 (local.get $p)) (local.get $vy)))
                (f64.store offset=16 (local.get $rv) (f64.sub (f64.load offset=40 (local.get $p)) (local.get $vz)))
                (f64.store offset=24 (local.get $p) (local.get $vx))
                (f64.store offset=32 (local.get $p) (local.get $vy))
                (f64.store offset=40 (local.get $p) (local.get $vz))
                (i32.store (call $a_fl (local.get $mem)) (i32.const 1))
                (i32.store (call $a_tk (local.get $mem)) (i32.const 1))
                (local.set $tc (i32.add (local.get $tc) (i32.const 1)))
                (local.set $q (i32.add (local.get $q) (i32.const 1)))
                (br $rl))))
          (else
            ;; REFINE
            (local.set $q (i32.const 0))
            (block $fd
              (loop $fl
                (br_if $fd (i32.ge_u (local.get $q) (local.get $cm)))
                (local.set $mem (select (local.get $ma) (local.get $mb) (i32.eqz (local.get $q))))
                (local.set $p (call $a_atom (local.get $mem)))
                (local.set $rv (i32.add (global.get $RELV4) (i32.mul (local.get $mem) (i32.const 24))))
                ;; v = v + RELV; RELV = 0.0; fine; done; one transition counted
                (f64.store offset=24 (local.get $p) (f64.add (f64.load offset=24 (local.get $p)) (f64.load (local.get $rv))))
                (f64.store offset=32 (local.get $p) (f64.add (f64.load offset=32 (local.get $p)) (f64.load offset=8 (local.get $rv))))
                (f64.store offset=40 (local.get $p) (f64.add (f64.load offset=40 (local.get $p)) (f64.load offset=16 (local.get $rv))))
                (f64.store (local.get $rv) (f64.const 0.0))
                (f64.store offset=8 (local.get $rv) (f64.const 0.0))
                (f64.store offset=16 (local.get $rv) (f64.const 0.0))
                (i32.store (call $a_fl (local.get $mem)) (i32.const 0))
                (i32.store (call $a_tk (local.get $mem)) (i32.const 1))
                (local.set $tf (i32.add (local.get $tf) (i32.const 1)))
                (local.set $q (i32.add (local.get $q) (i32.const 1)))
                (br $fl))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l3)))
  ;; something moved: the energy it moved goes to work4 and to the ledger
  (if (i32.gt_u (i32.add (local.get $tc) (local.get $tf)) (i32.const 0))
    (then
      (f64.store offset=416 (i32.const 0) (call $a_kin))
      (local.set $de
        (f64.sub (f64.add (f64.load offset=416 (i32.const 0)) (f64.load offset=424 (i32.const 0)))
                 (local.get $before)))
      (f64.store offset=432 (i32.const 0) (f64.add (f64.load offset=432 (i32.const 0)) (local.get $de)))
      (i64.store offset=456 (i32.const 0)
        (i64.add (i64.load offset=456 (i32.const 0))
                 (i64.extend_i32_u (i32.add (local.get $tc) (local.get $tf)))))
      (local.set $dir
        (if (result i32) (i32.eqz (local.get $tf))
          (then (i32.const 1))
          (else (if (result i32) (i32.eqz (local.get $tc)) (then (i32.const 2)) (else (i32.const 4))))))
      (call $a_post (i64.load offset=352 (i32.const 0)) (local.get $dir) (local.get $de)
        (f64.convert_i32_u (i32.add (local.get $tc) (local.get $tf)))))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: the step

;; $a_step: one step of velocity Verlet (SPEC_S4 section 5; referee `Mirror::a_step`): if framed,
;; $a_refresh; half kick; drift x = x + dt4 vx and wrap, all atoms; forces at the new positions; half
;; kick; e_kin4; steps4 + 1; drift = |((e_kin4 + e_pair4) - work4) - l0_4|, drift_peak4 the max. Velocity
;; Verlet is the integrator of Sim; it keeps the energy within the harmonic swing (omega dt)^2 / 4.
;; Reads and writes $ATOMS4 and the header fields named. No parameters, no result.
;; Must not break: the order above; the drift's grouping; drift_peak4 by f64.max (NaN propagates).
(func $a_step
  (local $i i32) (local $n i32) (local $p i32) (local $dt f64) (local $d f64)
  (if (i32.load offset=368 (i32.const 0)) (then (call $a_refresh)))
  (call $a_kick)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $dt (f64.load offset=328 (i32.const 0)))
  ;; the drift, atom by atom: each coordinate x + dt v, then wrapped into the box
  (block $dd
    (loop $dl
      (br_if $dd (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (f64.store (local.get $p)
        (call $a_wrap (f64.add (f64.load (local.get $p)) (f64.mul (local.get $dt) (f64.load offset=24 (local.get $p))))))
      (f64.store offset=8 (local.get $p)
        (call $a_wrap (f64.add (f64.load offset=8 (local.get $p)) (f64.mul (local.get $dt) (f64.load offset=32 (local.get $p))))))
      (f64.store offset=16 (local.get $p)
        (call $a_wrap (f64.add (f64.load offset=16 (local.get $p)) (f64.mul (local.get $dt) (f64.load offset=40 (local.get $p))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $dl)))
  (call $a_forces)
  (call $a_kick)
  ;; the energy after the step, the step counted, and the drift of the closed ledger
  (f64.store offset=416 (i32.const 0) (call $a_kin))
  (i64.store offset=352 (i32.const 0) (i64.add (i64.load offset=352 (i32.const 0)) (i64.const 1)))
  (local.set $d
    (f64.abs
      (f64.sub
        (f64.sub (f64.add (f64.load offset=416 (i32.const 0)) (f64.load offset=424 (i32.const 0)))
                 (f64.load offset=432 (i32.const 0)))
        (f64.load offset=504 (i32.const 0)))))
  (f64.store offset=512 (i32.const 0) (f64.max (f64.load offset=512 (i32.const 0)) (local.get $d))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: the reading of every pair ($a_close's first part); also run by a_init

;; $a_rout(r, e, l2, mu) -> f64: r_out, the outer turning point of a pair at distance r with energy
;; e_rel = e and angular momentum squared l2 (SPEC_S4 section 5, `table.rs:520`; referee
;; `Mirror::outer`), bohr. +inf when e >= 0 (unbound) or when no wall is found below 200 bohr.
;; From lo = max(r, r[0]): if u(lo) > e, lo is the point; else hi = 2 lo, then up to 64 times: stop
;; unfound if hi > 200, found if u(hi) > e, else lo = hi, hi = 1.5 hi. Then 80 bisections on
;; u(mid) > e; the result is the midpoint of the last bracket.
;;   r: bohr. e: Ha. l2: angular momentum squared. mu: reduced mass. Reads the slot. Writes $g*.
(func $a_rout (param $r f64) (param $e f64) (param $l2 f64) (param $mu f64) (result f64)
  (local $lo f64) (local $hi f64) (local $mid f64) (local $it i32) (local $found i32)
  (if (f64.ge (local.get $e) (f64.const 0.0)) (then (return (f64.const inf))))
  (local.set $lo (f64.max (local.get $r) (f64.load offset=128 (call $a_slot))))
  (if (f64.gt (call $a_ueff (local.get $lo) (local.get $l2) (local.get $mu)) (local.get $e))
    (then (return (local.get $lo))))
  (local.set $hi (f64.mul (f64.const 2.0) (local.get $lo)))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $it) (i32.const 64)))
      (br_if $sd (f64.gt (local.get $hi) (f64.const 200.0)))
      (if (f64.gt (call $a_ueff (local.get $hi) (local.get $l2) (local.get $mu)) (local.get $e))
        (then (local.set $found (i32.const 1)) (br $sd)))
      (local.set $lo (local.get $hi))
      (local.set $hi (f64.mul (local.get $hi) (f64.const 1.5)))
      (local.set $it (i32.add (local.get $it) (i32.const 1)))
      (br $sl)))
  (if (i32.eqz (local.get $found)) (then (return (f64.const inf))))
  ;; 80 bisections; it starts at zero
  (local.set $it (i32.const 0))
  (block $bd
    (loop $bl
      (br_if $bd (i32.ge_u (local.get $it) (i32.const 80)))
      (local.set $mid (f64.mul (f64.const 0.5) (f64.add (local.get $lo) (local.get $hi))))
      (if (f64.gt (call $a_ueff (local.get $mid) (local.get $l2) (local.get $mu)) (local.get $e))
        (then (local.set $hi (local.get $mid)))
        (else (local.set $lo (local.get $mid))))
      (local.set $it (i32.add (local.get $it) (i32.const 1)))
      (br $bl)))
  (f64.mul (f64.const 0.5) (f64.add (local.get $lo) (local.get $hi))))

;; $a_readings: the reading of every pair, $a_close's first part, also run by a_init (SPEC_S4 section 5;
;; referee `Mirror::readings`). Pair k, i outer and j inner: the minimum image d, r as in $a_forces, the
;; relative velocity w = v_j - v_i, mu = (m4 m4) / (m4 + m4), ke = (0.5 mu) ((wx wx + wy wy) + wz wz),
;; e_rel = ke + U(r), the angular momentum L = mu (d x w) and l2 = (lx lx + ly ly) + lz lz, r_out, and
;; bonded = e_rel < 0 and r < r_out: the pair is bound and inside its outer wall.
;; Reads n4, m4, $ATOMS4, the slot. Writes $READ4 (e_rel @0, bonded @8).
;; Must not break: the pair order (k counts with it); each product's grouping as written.
(func $a_readings
  (local $n i32) (local $i i32) (local $j i32) (local $k i32) (local $pi i32) (local $pj i32) (local $rd i32)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $wx f64) (local $wy f64) (local $wz f64)
  (local $mu f64) (local $ke f64) (local $r f64) (local $er f64) (local $lx f64) (local $ly f64) (local $lz f64)
  (local $l2 f64) (local $ro f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  ;; mu, the reduced mass of two atoms of mass m4
  (local.set $mu
    (f64.div (f64.mul (f64.load offset=336 (i32.const 0)) (f64.load offset=336 (i32.const 0)))
             (f64.add (f64.load offset=336 (i32.const 0)) (f64.load offset=336 (i32.const 0)))))
  (block $od
    (loop $ol
      (br_if $od (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $pi (call $a_atom (local.get $i)))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_u (local.get $j) (local.get $n)))
          (local.set $pj (call $a_atom (local.get $j)))
          (local.set $rd (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4))))
          (local.set $dx (call $a_d1 (f64.load (local.get $pi)) (f64.load (local.get $pj))))
          (local.set $dy (call $a_d1 (f64.load offset=8 (local.get $pi)) (f64.load offset=8 (local.get $pj))))
          (local.set $dz (call $a_d1 (f64.load offset=16 (local.get $pi)) (f64.load offset=16 (local.get $pj))))
          (local.set $r
            (f64.max
              (f64.sqrt
                (f64.add
                  (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                  (f64.mul (local.get $dz) (local.get $dz))))
              (f64.const 1e-9)))
          (local.set $wx (f64.sub (f64.load offset=24 (local.get $pj)) (f64.load offset=24 (local.get $pi))))
          (local.set $wy (f64.sub (f64.load offset=32 (local.get $pj)) (f64.load offset=32 (local.get $pi))))
          (local.set $wz (f64.sub (f64.load offset=40 (local.get $pj)) (f64.load offset=40 (local.get $pi))))
          ;; ke = (0.5 mu) |w|^2; e_rel = ke + U(r)
          (local.set $ke
            (f64.mul (f64.mul (f64.const 0.5) (local.get $mu))
              (f64.add
                (f64.add (f64.mul (local.get $wx) (local.get $wx)) (f64.mul (local.get $wy) (local.get $wy)))
                (f64.mul (local.get $wz) (local.get $wz)))))
          (local.set $er (f64.add (local.get $ke) (call $a_U (local.get $r))))
          ;; L = mu (d x w), its components and l2 = |L|^2
          (local.set $lx (f64.mul (local.get $mu)
            (f64.sub (f64.mul (local.get $dy) (local.get $wz)) (f64.mul (local.get $dz) (local.get $wy)))))
          (local.set $ly (f64.mul (local.get $mu)
            (f64.sub (f64.mul (local.get $dz) (local.get $wx)) (f64.mul (local.get $dx) (local.get $wz)))))
          (local.set $lz (f64.mul (local.get $mu)
            (f64.sub (f64.mul (local.get $dx) (local.get $wy)) (f64.mul (local.get $dy) (local.get $wx)))))
          (local.set $l2
            (f64.add
              (f64.add (f64.mul (local.get $lx) (local.get $lx)) (f64.mul (local.get $ly) (local.get $ly)))
              (f64.mul (local.get $lz) (local.get $lz))))
          ;; r_out, then the reading
          (local.set $ro (call $a_rout (local.get $r) (local.get $er) (local.get $l2) (local.get $mu)))
          (f64.store (local.get $rd) (local.get $er))
          (i32.store offset=8 (local.get $rd)
            (i32.and (f64.lt (local.get $er) (f64.const 0.0)) (f64.lt (local.get $r) (local.get $ro))))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jl)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ol))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 3: $a_envelope -- dt is refined, not fixed

;; $a_envelope: refine dt (SPEC_S4 section 3, `sim.rs:2600` refresh_envelope, `clock.rs:214-270`;
;; referee `Mirror::a_envelope` and `Mirror::inner`). Why: Sim does not hold dt fixed; at every
;; boundary it widens the curvature envelope to the stiffest wall the hottest pair can reach, and halves
;; dt until omega dt <= tau / 64. On ACUITY-B's scene that is two halvings, dt = 1.2247 a.u. against the
;; well's 4.896, and the record's 56 transitions hold only at that dt (SCAFFOLD.md 14).
;; e = the largest e_rel seen, e_rel_max4 against every pair in order by strict greater-than. If e did
;; not grow and k_env4 > 0: nothing. Else e_rel_max4 <- e; r_in, the inner turning point at energy e;
;; k = |C(r_in)|, then for every knot r[i] >= r_in, k = max(k, |C(r[i])|) and for i > 0 also
;; |C(r[i] - 1e-9)| (the spline's curvature jumps at a knot; both sides are read). k_env4 <- k;
;; omega = sqrt(k / mu0) with mu0 = 0.5 m4; dt4 <- dt_ref4 halved until omega dt4 <= tau / 64, at
;; most 20 times.
;; Reads $READ4, e_rel_max4 @576, k_env4 @584, dt_ref4 @568, m4, the slot. Writes e_rel_max4, k_env4,
;; dt4 @328.
;; Must not break: the scans' orders; f64.max in the envelope; the test omega dt4 <= tau / 64 with
;; tau / 64 as one division.
(func $a_envelope
  (local $n i32) (local $np i32) (local $k i32) (local $cb i32) (local $K i32) (local $i i32) (local $it i32)
  (local $skip i32)
  (local $e f64) (local $er f64) (local $hi f64) (local $lo f64) (local $nx f64) (local $a f64) (local $b f64)
  (local $mid f64) (local $rin f64) (local $kk f64) (local $ri f64) (local $om f64) (local $dt f64) (local $mu0 f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  ;; np = n (n - 1) / 2 pairs; e starts at e_rel_max4
  (local.set $np (i32.shr_u (i32.mul (local.get $n) (i32.sub (local.get $n) (i32.const 1))) (i32.const 1)))
  (local.set $e (f64.load offset=576 (i32.const 0)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $er (f64.load (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4)))))
      (if (f64.gt (local.get $er) (local.get $e)) (then (local.set $e (local.get $er))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  ;; nothing grew and the envelope is set: dt stays
  (if (i32.and (f64.le (local.get $e) (f64.load offset=576 (i32.const 0)))
               (f64.gt (f64.load offset=584 (i32.const 0)) (f64.const 0.0)))
    (then (return)))
  (f64.store offset=576 (i32.const 0) (local.get $e))
  (local.set $cb (call $a_slot))
  (local.set $K (i32.load (local.get $cb)))
  (local.set $mu0 (f64.mul (f64.const 0.5) (f64.load offset=336 (i32.const 0))))
  ;; inner turning point (table.rs:446)
  (local.set $hi (f64.max (f64.load offset=8 (local.get $cb)) (f64.load offset=128 (local.get $cb))))
  (local.set $lo (local.get $hi))
  ;; shrink lo by 0.9 until U(lo) > e; below 1e-4 bohr take r_in there and skip the bisection
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $it) (i32.const 200)))
      (local.set $nx (f64.mul (local.get $lo) (f64.const 0.9)))
      (if (f64.lt (local.get $nx) (f64.const 1e-4))
        (then (local.set $rin (local.get $nx)) (local.set $skip (i32.const 1)) (br $sd)))
      (if (f64.gt (call $a_U (local.get $nx)) (local.get $e))
        (then (local.set $lo (local.get $nx)) (br $sd)))
      (local.set $lo (local.get $nx))
      (local.set $it (i32.add (local.get $it) (i32.const 1)))
      (br $sl)))
  ;; 80 bisections between lo (U above e) and hi
  (if (i32.eqz (local.get $skip))
    (then
      (local.set $a (local.get $lo))
      (local.set $b (local.get $hi))
      (local.set $it (i32.const 0))
      (block $bd
        (loop $bl
          (br_if $bd (i32.ge_u (local.get $it) (i32.const 80)))
          (local.set $mid (f64.mul (f64.const 0.5) (f64.add (local.get $a) (local.get $b))))
          (if (f64.gt (call $a_U (local.get $mid)) (local.get $e))
            (then (local.set $a (local.get $mid)))
            (else (local.set $b (local.get $mid))))
          (local.set $it (i32.add (local.get $it) (i32.const 1)))
          (br $bl)))
      (local.set $rin (f64.mul (f64.const 0.5) (f64.add (local.get $a) (local.get $b))))))
  ;; the stiffness envelope (table.rs:494)
  (local.set $kk (f64.abs (call $a_Cc (local.get $rin))))
  (local.set $i (i32.const 0))
  (block $ed
    (loop $el
      (br_if $ed (i32.ge_u (local.get $i) (local.get $K)))
      (local.set $ri (f64.load offset=128 (i32.add (local.get $cb) (i32.shl (local.get $i) (i32.const 3)))))
      (if (f64.ge (local.get $ri) (local.get $rin))
        (then
          (local.set $kk (f64.max (local.get $kk) (f64.abs (call $a_Cc (local.get $ri)))))
          (if (i32.gt_u (local.get $i) (i32.const 0))
            (then
              (local.set $kk
                (f64.max (local.get $kk)
                  (f64.abs (call $a_Cc (f64.sub (local.get $ri) (f64.const 1e-9))))))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $el)))
  (f64.store offset=584 (i32.const 0) (local.get $kk))
  ;; omega, the stiffest angular frequency, and the halving of dt from dt_ref4
  (local.set $om (f64.sqrt (f64.div (local.get $kk) (local.get $mu0))))
  (local.set $dt (f64.load offset=568 (i32.const 0)))
  (if (f64.gt (local.get $om) (f64.const 0.0))
    (then
      (local.set $it (i32.const 0))
      (block $hd
        (loop $hl
          (br_if $hd (i32.ge_u (local.get $it) (i32.const 20)))
          (br_if $hd (f64.le (f64.mul (local.get $om) (local.get $dt))
                             (f64.div (f64.const 0x1.921fb54442d18p2) (f64.const 64.0))))
          (local.set $dt (f64.mul (local.get $dt) (f64.const 0.5)))
          (local.set $it (i32.add (local.get $it) (i32.const 1)))
          (br $hl)))))
  (f64.store offset=328 (i32.const 0) (local.get $dt)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: the composite layer (HolonLayer::step_boundary), on the readings

;; $a_pair(k) -> i32: the pair index k decoded into its atoms, i | (j << 8), pairs ordered i outer, j
;; inner (the referee keeps `Mirror::pairs` as a list). Row i starts at base = sum over i' < i of
;; (n - 1 - i'); j = i + 1 + (k - base). Reads n4. j and i fit in 8 bits each (n4 <= 64).
(func $a_pair (param $k i32) (result i32)
  (local $n i32) (local $i i32) (local $base i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (block $d
    (loop $l
      (br_if $d (i32.lt_u (i32.sub (local.get $k) (local.get $base))
                          (i32.sub (i32.sub (local.get $n) (i32.const 1)) (local.get $i))))
      (local.set $base (i32.add (local.get $base) (i32.sub (i32.sub (local.get $n) (i32.const 1)) (local.get $i))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (i32.or (local.get $i)
    (i32.shl
      (i32.add (i32.add (local.get $i) (i32.const 1)) (i32.sub (local.get $k) (local.get $base)))
      (i32.const 8))))

;; $a_layer: the composite layer, HolonLayer::step_boundary (`holon.rs:307`) on the complete pair list,
;; with scale = |d_e| (the well's depth), DWELL_K = 3, CLOSURE_DEFECT_MAX = 1e-2 (SPEC_S4 section 5;
;; referee `Mirror::layer`).
;; (1) Per pair: defect = |e_rel - e_prev| / scale if it has a previous reading, else +inf; e_prev =
;;     e_rel; bonded: dwell_b + 1 (at most 255), dwell_u = 0; else the reverse.
;; (2) Per pair with a row: the row carries e_bond = e_rel and the defect, peak = max with a finite
;;     defect; three boundaries unbound (dwell_u >= 3) retire the row (alive 0, row -1, live4 - 1).
;; (3) The atoms of the pairs with rows are taken. Eligible: no row, bonded, neither atom taken, three
;;     boundaries bound, defect <= 1e-2, in pair order; sorted by e_rel, deepest first; in that order a
;;     pair whose atom is taken is skipped, else the lowest free slot becomes its row (alive 1, m0 i,
;;     m1 j, e_bond, defect, peak, defect0 = defect), both atoms taken, live4 + 1.
;; A pair is made one holon only when it closes: bound for three boundaries with its energy steady to
;; 1e-2 of the well (straight line step 7).
;; Reads $READ4, $CAND4, $ROWS4, the slot's d_e. Writes $CAND4, $ROWS4, $TAKEN4, $ELIG4, live4 @376.
;; Must not break: the three phases in order; the sort's strict less-than and its swap.
(func $a_layer
  (local $n i32) (local $np i32) (local $k i32) (local $cp i32) (local $rd i32) (local $rp i32)
  (local $b i32) (local $row i32) (local $i i32) (local $j i32) (local $x i32) (local $y i32) (local $mn i32)
  (local $cnt i32) (local $pk i32) (local $s i32) (local $t i32) (local $old i32) (local $found i32)
  (local $scale f64) (local $er f64) (local $df f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $np (i32.shr_u (i32.mul (local.get $n) (i32.sub (local.get $n) (i32.const 1))) (i32.const 1)))
  (local.set $scale (f64.abs (f64.load offset=16 (call $a_slot))))
  ;; (1) per pair: defect, dwell
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
      (local.set $rd (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4))))
      (local.set $er (f64.load (local.get $rd)))
      (local.set $b (i32.load offset=8 (local.get $rd)))
      ;; defect against the previous reading, or +inf at the first
      (if (i32.load offset=28 (local.get $cp))
        (then
          (local.set $df
            (f64.div (f64.abs (f64.sub (local.get $er) (f64.load (local.get $cp)))) (local.get $scale))))
        (else (local.set $df (f64.const inf))))
      (f64.store offset=8 (local.get $cp) (local.get $df))
      (f64.store (local.get $cp) (local.get $er))
      (i32.store offset=28 (local.get $cp) (i32.const 1))
      ;; the dwell counts: the one that grows adds 1 below 255 (the compare is 0 or 1), the other resets
      (if (local.get $b)
        (then
          (local.set $old (i32.load offset=20 (local.get $cp)))
          (i32.store offset=20 (local.get $cp)
            (i32.add (local.get $old) (i32.lt_u (local.get $old) (i32.const 255))))
          (i32.store offset=24 (local.get $cp) (i32.const 0)))
        (else
          (local.set $old (i32.load offset=24 (local.get $cp)))
          (i32.store offset=24 (local.get $cp)
            (i32.add (local.get $old) (i32.lt_u (local.get $old) (i32.const 255))))
          (i32.store offset=20 (local.get $cp) (i32.const 0))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l1)))
  ;; (2) pairs with rows: carry the reading, retire on dwell_u >= 3
  (local.set $k (i32.const 0))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
      (local.set $row (i32.load offset=16 (local.get $cp)))
      (if (i32.ge_s (local.get $row) (i32.const 0))
        (then
          (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $row) (i32.const 48))))
          (local.set $df (f64.load offset=8 (local.get $cp)))
          (f64.store offset=16 (local.get $rp)
            (f64.load (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4)))))
          (f64.store offset=24 (local.get $rp) (local.get $df))
          ;; peak = max(peak, defect) only for a finite defect
          (if (f64.lt (f64.abs (local.get $df)) (f64.const inf))
            (then
              (f64.store offset=32 (local.get $rp)
                (f64.max (f64.load offset=32 (local.get $rp)) (local.get $df)))))
          ;; three boundaries unbound: the row retires
          (if (i32.ge_u (i32.load offset=24 (local.get $cp)) (i32.const 3))
            (then
              (i32.store (local.get $rp) (i32.const 0))
              (i32.store offset=16 (local.get $cp) (i32.const -1))
              (i32.store offset=376 (i32.const 0)
                (i32.sub (i32.load offset=376 (i32.const 0)) (i32.const 1)))))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l2)))
  ;; (3) TAKEN4 from the pairs with rows; ELIG4 the eligible, sorted by e_rel
  ;; TAKEN4 here: 1 for an atom already in a row; cnt counts the eligible pairs
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (local.set $k (i32.const 0))
  (local.set $cnt (i32.const 0))
  (block $d3
    (loop $l3
      (br_if $d3 (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
      (local.set $pk (call $a_pair (local.get $k)))
      (local.set $i (i32.and (local.get $pk) (i32.const 255)))
      (local.set $j (i32.shr_u (local.get $pk) (i32.const 8)))
      (if (i32.ge_s (i32.load offset=16 (local.get $cp)) (i32.const 0))
        (then
          (i32.store (call $a_tk (local.get $i)) (i32.const 1))
          (i32.store (call $a_tk (local.get $j)) (i32.const 1))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l3)))
  (local.set $k (i32.const 0))
  (block $d4
    (loop $l4
      (br_if $d4 (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
      (local.set $rd (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4))))
      (local.set $pk (call $a_pair (local.get $k)))
      (local.set $i (i32.and (local.get $pk) (i32.const 255)))
      (local.set $j (i32.shr_u (local.get $pk) (i32.const 8)))
      ;; eligible: no row, bonded, neither atom taken, dwell_b >= 3, defect <= 1e-2
      (if (i32.and
            (i32.and
              (i32.and
                (i32.lt_s (i32.load offset=16 (local.get $cp)) (i32.const 0))
                (i32.load offset=8 (local.get $rd)))
              (i32.and
                (i32.eqz (i32.load (call $a_tk (local.get $i))))
                (i32.eqz (i32.load (call $a_tk (local.get $j))))))
            (i32.and
              (i32.ge_u (i32.load offset=20 (local.get $cp)) (i32.const 3))
              (f64.le (f64.load offset=8 (local.get $cp)) (f64.const 1e-2))))
        (then
          (i32.store (i32.add (global.get $ELIG4) (i32.shl (local.get $cnt) (i32.const 2))) (local.get $k))
          (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l4)))
  ;; selection sort by e_rel, strict <, swap
  (local.set $x (i32.const 0))
  (block $d5
    (loop $l5
      (br_if $d5 (i32.ge_u (local.get $x) (local.get $cnt)))
      (local.set $mn (local.get $x))
      (local.set $y (i32.add (local.get $x) (i32.const 1)))
      (block $d6
        (loop $l6
          (br_if $d6 (i32.ge_u (local.get $y) (local.get $cnt)))
          (if (f64.lt
                (f64.load (i32.add (global.get $READ4)
                  (i32.shl (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $y) (i32.const 2)))) (i32.const 4))))
                (f64.load (i32.add (global.get $READ4)
                  (i32.shl (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $mn) (i32.const 2)))) (i32.const 4)))))
            (then (local.set $mn (local.get $y))))
          (local.set $y (i32.add (local.get $y) (i32.const 1)))
          (br $l6)))
      (local.set $t (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $x) (i32.const 2)))))
      (i32.store (i32.add (global.get $ELIG4) (i32.shl (local.get $x) (i32.const 2)))
        (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $mn) (i32.const 2)))))
      (i32.store (i32.add (global.get $ELIG4) (i32.shl (local.get $mn) (i32.const 2))) (local.get $t))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $l5)))
  ;; in that order: skip if an atom is taken, else the lowest free slot becomes the row
  (local.set $x (i32.const 0))
  (block $d7
    (loop $l7
      (br_if $d7 (i32.ge_u (local.get $x) (local.get $cnt)))
      (local.set $k (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $x) (i32.const 2)))))
      (local.set $pk (call $a_pair (local.get $k)))
      (local.set $i (i32.and (local.get $pk) (i32.const 255)))
      (local.set $j (i32.shr_u (local.get $pk) (i32.const 8)))
      (if (i32.eqz (i32.or (i32.load (call $a_tk (local.get $i))) (i32.load (call $a_tk (local.get $j)))))
        (then
          (local.set $s (i32.const 0))
          (local.set $found (i32.const 0))
          ;; the lowest free slot
          (block $sd
            (loop $sl
              (br_if $sd (i32.ge_u (local.get $s) (i32.const 64)))
              (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $s) (i32.const 48))))
              (if (i32.eqz (i32.load (local.get $rp)))
                (then (local.set $found (i32.const 1)) (br $sd)))
              (local.set $s (i32.add (local.get $s) (i32.const 1)))
              (br $sl)))
          (if (local.get $found)
            (then
              (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
              (local.set $df (f64.load offset=8 (local.get $cp)))
              (i32.store (local.get $rp) (i32.const 1))
              (i32.store offset=4 (local.get $rp) (local.get $i))
              (i32.store offset=8 (local.get $rp) (local.get $j))
              (f64.store offset=16 (local.get $rp)
                (f64.load (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4)))))
              (f64.store offset=24 (local.get $rp) (local.get $df))
              (f64.store offset=32 (local.get $rp) (local.get $df))
              (f64.store offset=40 (local.get $rp) (local.get $df))
              (i32.store offset=16 (local.get $cp) (local.get $s))
              (i32.store (call $a_tk (local.get $i)) (i32.const 1))
              (i32.store (call $a_tk (local.get $j)) (i32.const 1))
              (i32.store offset=376 (i32.const 0)
                (i32.add (i32.load offset=376 (i32.const 0)) (i32.const 1)))))))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $l7))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: $a_close, one per frame

;; $a_close: the boundary, one per frame (SPEC_S4 section 5; referee `Mirror::a_close`): frame4 + 1;
;; the readings; the envelope; the momentum residual res = |P - p0| with P from $a_mom_ax and
;; mom_peak4 the max; the composite layer.
;; Reads p0 @472 to @488. Writes frame4 @360, mom_peak4 @496, and what its callees write.
;; Must not break: the order readings, envelope, momentum, layer; res's grouping (qx qx + qy qy) + qz qz.
(func $a_close
  (local $qx f64) (local $qy f64) (local $qz f64) (local $res f64)
  (i64.store offset=360 (i32.const 0) (i64.add (i64.load offset=360 (i32.const 0)) (i64.const 1)))
  (call $a_readings)
  (call $a_envelope)
  (local.set $qx (f64.sub (call $a_mom_ax (i32.const 0)) (f64.load offset=472 (i32.const 0))))
  (local.set $qy (f64.sub (call $a_mom_ax (i32.const 1)) (f64.load offset=480 (i32.const 0))))
  (local.set $qz (f64.sub (call $a_mom_ax (i32.const 2)) (f64.load offset=488 (i32.const 0))))
  (local.set $res
    (f64.sqrt
      (f64.add
        (f64.add (f64.mul (local.get $qx) (local.get $qx)) (f64.mul (local.get $qy) (local.get $qy)))
        (f64.mul (local.get $qz) (local.get $qz)))))
  (f64.store offset=496 (i32.const 0) (f64.max (f64.load offset=496 (i32.const 0)) (local.get $res)))
  (call $a_layer))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 7: marks (52-byte records)

;; $a_mark(px, py, pz, sx, sy, sz, ax, ay, az, tag, flags): write one 52-byte mark record at
;; $MARKS4 + 52 mark_count4 and count it (SPEC_S4 section 7, SPEC.md section 7; the referee packs with
;; `holon_draw::Instance::pack_as` in `Mirror::a_marks`). Kind 7 (Sphere), rgba (255, 255, 255, 255),
;; angle, detail and variant zero.
;;   px py pz: position, bohr from the box centre. sx sy sz: size. ax ay az: aux. tag: the holon tag.
;;   flags: the flags byte (bit 0 pin, bit 1 coarse, bit 2 DECLARED).
;; Reads mark_count4 @372. Writes one record and mark_count4.
;; Must not break: the record is zeroed whole first; every f64 becomes f32 by f32.demote_f64; the count
;; is stored last.
(func $a_mark
  (param $px f64) (param $py f64) (param $pz f64)
  (param $sx f64) (param $sy f64) (param $sz f64)
  (param $ax f64) (param $ay f64) (param $az f64)
  (param $tag i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS4) (i32.mul (i32.load offset=372 (i32.const 0)) (i32.const 52))))
  ;; zero the 52 bytes: six 8-byte stores and one 4-byte store at 48
  (i64.store (local.get $p) (i64.const 0))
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
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (local.get $sz)))
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))
  (f32.store offset=28 (local.get $p) (f32.demote_f64 (local.get $ay)))
  (f32.store offset=32 (local.get $p) (f32.demote_f64 (local.get $az)))
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (i32.const 255))
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (i32.const 7))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  (i32.store offset=372 (i32.const 0)
    (i32.add (i32.load offset=372 (i32.const 0)) (i32.const 1))))

;; $a_marks: rewrite the marks (SPEC_S4 section 7; referee `Mirror::a_marks`). c = 0.5 L4, the box's
;; centre, is taken off every position. dcl is the carried slot's DECLARED bit. First every FINE atom
;; ascending: size 0.5, aux its velocity, tag 0, flags dcl << 2. Then ONE mark per composite by its
;; lowest member ascending: a lone atom at its place, size 1, aux (1, 0, 0); a row at p_m0 + 0.5 times
;; the minimum image from m0 to m1, size 2, aux (2, defect, 0); tag 1 + i; flags 1 | coarse_i << 1 |
;; dcl << 2. At most 64 + 64 = 128 records.
;; Reads n4, L4, $ATOMS4, $FLAGS4, $ROWS4, the slot's flags. Writes $MARKS4, mark_count4, $TAKEN4.
;; Must not break: fine atoms first, then composites; a row's member m1 is skipped, so each row has one
;; tagged mark (gate A7).
(func $a_marks
  (local $n i32) (local $i i32) (local $s i32) (local $p i32) (local $p1 i32) (local $rp i32)
  (local $code i32) (local $dcl i32) (local $m1 i32)
  (local $c f64) (local $dx f64) (local $dy f64) (local $dz f64)
  (i32.store offset=372 (i32.const 0) (i32.const 0))  ;; mark_count4
  (local.set $n (i32.load offset=320 (i32.const 0)))
  ;; c, the box centre; dcl, 1 on slot 0 (DECLARED) and 0 on slot 1
  (local.set $c (f64.mul (f64.const 0.5) (f64.load offset=344 (i32.const 0))))
  (local.set $dcl (i32.and (i32.load offset=4 (call $a_slot)) (i32.const 1)))
  ;; the fine atoms, untagged
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $i) (local.get $n)))
      (if (i32.eqz (i32.load (call $a_fl (local.get $i))))
        (then
          (local.set $p (call $a_atom (local.get $i)))
          (call $a_mark
            (f64.sub (f64.load (local.get $p)) (local.get $c))
            (f64.sub (f64.load offset=8 (local.get $p)) (local.get $c))
            (f64.sub (f64.load offset=16 (local.get $p)) (local.get $c))
            (f64.const 0.5) (f64.const 0.5) (f64.const 0.5)
            (f64.load offset=24 (local.get $p)) (f64.load offset=32 (local.get $p)) (f64.load offset=40 (local.get $p))
            (i32.const 0) (i32.shl (local.get $dcl) (i32.const 2)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l1)))
  ;; the composites: TAKEN4 holds slot+1 at m0 and -(slot+1) at m1
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $s) (i32.const 64)))
      (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $s) (i32.const 48))))
      (if (i32.load (local.get $rp))
        (then
          (i32.store (call $a_tk (i32.load offset=4 (local.get $rp))) (i32.add (local.get $s) (i32.const 1)))
          (i32.store (call $a_tk (i32.load offset=8 (local.get $rp)))
            (i32.sub (i32.const 0) (i32.add (local.get $s) (i32.const 1))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l2)))
  (local.set $i (i32.const 0))
  (block $d3
    (loop $l3
      (br_if $d3 (i32.ge_u (local.get $i) (local.get $n)))
      (block $c
        (local.set $code (i32.load (call $a_tk (local.get $i))))
        ;; a row's m1 is skipped: its row is drawn once, at m0
        (br_if $c (i32.lt_s (local.get $code) (i32.const 0)))
        (local.set $p (call $a_atom (local.get $i)))
        ;; a lone atom (code 0): its own mark
        (if (i32.eqz (local.get $code))
          (then
            (call $a_mark
              (f64.sub (f64.load (local.get $p)) (local.get $c))
              (f64.sub (f64.load offset=8 (local.get $p)) (local.get $c))
              (f64.sub (f64.load offset=16 (local.get $p)) (local.get $c))
              (f64.const 1.0) (f64.const 1.0) (f64.const 1.0)
              (f64.const 1.0) (f64.const 0.0) (f64.const 0.0)
              (i32.add (i32.const 1) (local.get $i))
              (i32.or
                (i32.or (i32.const 1) (i32.shl (i32.load (call $a_fl (local.get $i))) (i32.const 1)))
                (i32.shl (local.get $dcl) (i32.const 2)))))
          (else
            ;; a row: drawn at its centre, p_m0 plus half the minimum image to p_m1
            (local.set $rp
              (i32.add (global.get $ROWS4) (i32.mul (i32.sub (local.get $code) (i32.const 1)) (i32.const 48))))
            (local.set $m1 (i32.load offset=8 (local.get $rp)))
            (local.set $p1 (call $a_atom (local.get $m1)))
            (local.set $dx (call $a_d1 (f64.load (local.get $p)) (f64.load (local.get $p1))))
            (local.set $dy (call $a_d1 (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p1))))
            (local.set $dz (call $a_d1 (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p1))))
            (call $a_mark
              (f64.sub (f64.add (f64.load (local.get $p)) (f64.mul (f64.const 0.5) (local.get $dx))) (local.get $c))
              (f64.sub (f64.add (f64.load offset=8 (local.get $p)) (f64.mul (f64.const 0.5) (local.get $dy))) (local.get $c))
              (f64.sub (f64.add (f64.load offset=16 (local.get $p)) (f64.mul (f64.const 0.5) (local.get $dz))) (local.get $c))
              (f64.const 2.0) (f64.const 2.0) (f64.const 2.0)
              (f64.const 2.0) (f64.load offset=24 (local.get $rp)) (f64.const 0.0)
              (i32.add (i32.const 1) (local.get $i))
              (i32.or
                (i32.or (i32.const 1) (i32.shl (i32.load (call $a_fl (local.get $i))) (i32.const 1)))
                (i32.shl (local.get $dcl) (i32.const 2)))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l3))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 4: boot, init, frame

;; $a_zero_regions(keep_ref): zero every S4 region, REF4 too unless keep_ref (SPEC_S4 section 4; referee
;; `Mirror::clear_scene`). Byte counts: ATOMS4 3072 = 64 x 48; APAIR4, RELV4, POS0, REF4 1536 = 64 x 24;
;; FLAGS4 1024 = 64 x 16; TAKEN4 256 = 64 x 4; READ4 32256 = 2016 x 16; CAND4 64512 = 2016 x 32;
;; ROWS4 3072 = 64 x 48; ELIG4 8064 = 2016 x 4; MARKS4 6656 = 128 x 52. The tables are not touched.
(func $a_zero_regions (param $keep_ref i32)
  (call $a_zero (global.get $ATOMS4) (i32.const 3072))
  (call $a_zero (global.get $APAIR4) (i32.const 1536))
  (call $a_zero (global.get $RELV4) (i32.const 1536))
  (call $a_zero (global.get $FLAGS4) (i32.const 1024))
  (call $a_zero (global.get $POS0) (i32.const 1536))
  (if (i32.eqz (local.get $keep_ref))
    (then (call $a_zero (global.get $REF4) (i32.const 1536))))
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (call $a_zero (global.get $READ4) (i32.const 32256))
  (call $a_zero (global.get $CAND4) (i32.const 64512))
  (call $a_zero (global.get $ROWS4) (i32.const 3072))
  (call $a_zero (global.get $ELIG4) (i32.const 8064))
  (call $a_zero (global.get $MARKS4) (i32.const 6656)))

;; a_boot() (export): zero the S4 header (the 272 bytes from 320) and every S4 region, REF4 included;
;; n4 <- 0 (no scene); ledger_count <- 0 (SPEC_S4 section 4; referee `Mirror::a_boot`). Before any scene
;; every f64 getter returns 0.0 and every i32 getter 0.
(func $a_boot (export "a_boot")
  (call $a_zero (i32.const 320) (i32.const 272))
  (call $a_zero_regions (i32.const 0))
  (i32.store offset=320 (i32.const 0) (i32.const 0))
  (i32.store offset=60 (i32.const 0) (i32.const 0)))

;; $a_lcg() -> f64: ACUITY-B's generator (SPEC_S4 section 4; referee: the `lcg` closure of
;; `Mirror::a_init`): st <- st 6364136223846793005 + 1442695040888963407, wrapping (Knuth's MMIX
;; constants); return f64(st >> 11) / 2^53, a uniform number in [0, 1). Reads and writes $a_st.
(func $a_lcg (result f64)
  (global.set $a_st
    (i64.add (i64.mul (global.get $a_st) (i64.const 6364136223846793005)) (i64.const 1442695040888963407)))
  (f64.div (f64.convert_i64_u (i64.shr_u (global.get $a_st) (i64.const 11))) (f64.const 9007199254740992.0)))

;; a_init(curve, z, a, scene) -> i32 (export): start a scene (SPEC_S4 section 4; referee `Mirror::a_init`).
;;   curve: the slot, 0 (ACUITY-B's, DECLARED) or 1 (derived). z, a: the atom's nucleus, Z and A.
;;   scene: 0 ACUITY-B's 64-atom lattice, 1 one molecule.
;; Result: 1, or 0 when refused: curve or scene not 0 or 1 (unsigned compares also refuse negatives),
;; S3's table holds no row with Z = z and A = a, or the slot does not serve (z, z). A refusal adds one
;; to init_refusals4 and changes nothing else.
;; Else: zero the header but init_refusals4 and ref_peak4, and every region but REF4; ledger_count 0;
;; curve4, m4 from the slot; the tails; e_rel_max4 = -inf (k_env4 stays 0, so the first envelope always
;; runs); the scene; dt_ref4 = (tau / sqrt(|C(r_e)| / mu0)) / 64 with mu0 = 0.5 m4, one step being
;; 1/64 of the well's own period; POS0; $a_forces (unframed); e_kin4; l0_4 = (e_kin4 + e_pair4) - work4;
;; p0; the readings; the envelope (which sets dt4); every candidate's row <- -1.
;; Must not break: the refusals checked before anything is written; the order above.
(func $a_init (export "a_init") (param $curve i32) (param $z i32) (param $a i32) (param $scene i32) (result i32)
  (local $bad i32) (local $found i32) (local $k i32) (local $n i32) (local $row i32) (local $cb i32)
  (local $ir i32) (local $rpk f64) (local $i i32) (local $p i32)
  (local $px f64) (local $py f64) (local $pz f64) (local $mu0 f64)
  ;; refusals
  (local.set $bad
    (i32.or (i32.gt_u (local.get $curve) (i32.const 1)) (i32.gt_u (local.get $scene) (i32.const 1))))
  (if (i32.eqz (local.get $bad))
    (then
      ;; S3's table: scan the rows for Z = z and A = a (SPEC_S3 section 1 layout)
      (local.set $n (i32.load (global.get $NUC3)))
      (block $nd
        (loop $nl
          (br_if $nd (i32.ge_u (local.get $k) (local.get $n)))
          (local.set $row
            (i32.add (global.get $NUC3) (i32.add (i32.const 64) (i32.shl (local.get $k) (i32.const 5)))))
          (if (i32.and
                (i32.eq (i32.load (local.get $row)) (local.get $z))
                (i32.eq (i32.load offset=4 (local.get $row)) (local.get $a)))
            (then (local.set $found (i32.const 1)) (br $nd)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $nl)))
      (if (i32.eqz (local.get $found)) (then (local.set $bad (i32.const 1))))
      ;; the slot must serve the pair (z, z): za @32 and zb @36
      (local.set $cb (i32.add (global.get $CURVE4) (i32.shl (local.get $curve) (i32.const 13))))
      (if (i32.or
            (i32.ne (i32.load offset=32 (local.get $cb)) (local.get $z))
            (i32.ne (i32.load offset=36 (local.get $cb)) (local.get $z)))
        (then (local.set $bad (i32.const 1))))))
  (if (local.get $bad)
    (then
      (i32.store offset=468 (i32.const 0) (i32.add (i32.load offset=468 (i32.const 0)) (i32.const 1)))
      (return (i32.const 0))))
  ;; zero every region but REF4, and the header but init_refusals4 and ref_peak4
  (local.set $ir (i32.load offset=468 (i32.const 0)))
  (local.set $rpk (f64.load offset=520 (i32.const 0)))
  (call $a_zero (i32.const 320) (i32.const 272))
  (i32.store offset=468 (i32.const 0) (local.get $ir))
  (f64.store offset=520 (i32.const 0) (local.get $rpk))
  (call $a_zero_regions (i32.const 1))
  (i32.store offset=60 (i32.const 0) (i32.const 0))
  (i32.store offset=324 (i32.const 0) (local.get $curve))
  (f64.store offset=336 (i32.const 0) (f64.load offset=24 (local.get $cb)))
  (call $a_tails)
  (f64.store offset=576 (i32.const 0) (f64.const -inf))
  ;; the scene
  (if (i32.eqz (local.get $scene))
    (then
      ;; ACUITY-B's lattice: 64 atoms at ((i mod 4) + 0.5) 10, ((i / 4) mod 4 + 0.5) 10, ((i / 16) + 0.5)
      ;; 10 bohr in a 40-bohr box; velocities 2e-3 (2u - 1) in the order vx, vy, vz; their sum P kept
      (i32.store offset=320 (i32.const 0) (i32.const 64))
      (f64.store offset=344 (i32.const 0) (f64.const 40.0))
      (global.set $a_st (i64.const 0x53415421))
      (block $sd
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $i) (i32.const 64)))
          (local.set $p (call $a_atom (local.get $i)))
          (f64.store (local.get $p)
            (f64.mul (f64.add (f64.convert_i32_u (i32.rem_u (local.get $i) (i32.const 4))) (f64.const 0.5))
                     (f64.const 10.0)))
          (f64.store offset=8 (local.get $p)
            (f64.mul
              (f64.add
                (f64.convert_i32_u (i32.rem_u (i32.div_u (local.get $i) (i32.const 4)) (i32.const 4)))
                (f64.const 0.5))
              (f64.const 10.0)))
          (f64.store offset=16 (local.get $p)
            (f64.mul (f64.add (f64.convert_i32_u (i32.div_u (local.get $i) (i32.const 16))) (f64.const 0.5))
                     (f64.const 10.0)))
          (f64.store offset=24 (local.get $p)
            (f64.mul (f64.const 2e-3)
              (f64.sub (f64.mul (f64.const 2.0) (call $a_lcg)) (f64.const 1.0))))
          (f64.store offset=32 (local.get $p)
            (f64.mul (f64.const 2e-3)
              (f64.sub (f64.mul (f64.const 2.0) (call $a_lcg)) (f64.const 1.0))))
          (f64.store offset=40 (local.get $p)
            (f64.mul (f64.const 2e-3)
              (f64.sub (f64.mul (f64.const 2.0) (call $a_lcg)) (f64.const 1.0))))
          (local.set $px (f64.add (local.get $px) (f64.load offset=24 (local.get $p))))
          (local.set $py (f64.add (local.get $py) (f64.load offset=32 (local.get $p))))
          (local.set $pz (f64.add (local.get $pz) (f64.load offset=40 (local.get $p))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $sl)))
      ;; take the mean velocity P / 64 off every atom: the lattice's momentum is zero to rounding
      (local.set $i (i32.const 0))
      (block $vd
        (loop $vl
          (br_if $vd (i32.ge_u (local.get $i) (i32.const 64)))
          (local.set $p (call $a_atom (local.get $i)))
          (f64.store offset=24 (local.get $p)
            (f64.sub (f64.load offset=24 (local.get $p)) (f64.div (local.get $px) (f64.const 64.0))))
          (f64.store offset=32 (local.get $p)
            (f64.sub (f64.load offset=32 (local.get $p)) (f64.div (local.get $py) (f64.const 64.0))))
          (f64.store offset=40 (local.get $p)
            (f64.sub (f64.load offset=40 (local.get $p)) (f64.div (local.get $pz) (f64.const 64.0))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $vl))))
    (else
      ;; one molecule: atoms at 19.25 and 20.75 on x, closing at 1e-3 each way; momentum zero by symmetry
      (i32.store offset=320 (i32.const 0) (i32.const 2))
      (f64.store offset=344 (i32.const 0) (f64.const 40.0))
      (local.set $p (call $a_atom (i32.const 0)))
      (f64.store (local.get $p) (f64.const 19.25))
      (f64.store offset=8 (local.get $p) (f64.const 20.0))
      (f64.store offset=16 (local.get $p) (f64.const 20.0))
      (f64.store offset=24 (local.get $p) (f64.const 1e-3))
      (local.set $p (call $a_atom (i32.const 1)))
      (f64.store (local.get $p) (f64.const 20.75))
      (f64.store offset=8 (local.get $p) (f64.const 20.0))
      (f64.store offset=16 (local.get $p) (f64.const 20.0))
      (f64.store offset=24 (local.get $p) (f64.const -1e-3))))
  ;; dt_ref4 = (tau / sqrt(|C(r_e)| / mu0)) / 64
  (local.set $mu0 (f64.mul (f64.const 0.5) (f64.load offset=336 (i32.const 0))))
  (f64.store offset=568 (i32.const 0)
    (f64.div
      (f64.div (f64.const 0x1.921fb54442d18p2)
        (f64.sqrt (f64.div (f64.abs (call $a_Cc (f64.load offset=8 (call $a_slot)))) (local.get $mu0))))
      (f64.const 64.0)))
  ;; POS0
  (local.set $i (i32.const 0))
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (block $pd
    (loop $pl
      (br_if $pd (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (local.set $row (i32.add (global.get $POS0) (i32.mul (local.get $i) (i32.const 24))))
      (f64.store (local.get $row) (f64.load (local.get $p)))
      (f64.store offset=8 (local.get $row) (f64.load offset=8 (local.get $p)))
      (f64.store offset=16 (local.get $row) (f64.load offset=16 (local.get $p)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $pl)))
  ;; the first forces, unframed; the energy and momentum the drift and residual are measured against
  (call $a_forces)
  (f64.store offset=416 (i32.const 0) (call $a_kin))
  (f64.store offset=504 (i32.const 0)
    (f64.sub (f64.add (f64.load offset=416 (i32.const 0)) (f64.load offset=424 (i32.const 0)))
             (f64.load offset=432 (i32.const 0))))
  (f64.store offset=472 (i32.const 0) (call $a_mom_ax (i32.const 0)))
  (f64.store offset=480 (i32.const 0) (call $a_mom_ax (i32.const 1)))
  (f64.store offset=488 (i32.const 0) (call $a_mom_ax (i32.const 2)))
  (call $a_readings)
  (call $a_envelope)
  ;; every candidate row <- -1
  (local.set $k (i32.const 0))
  (block $cd
    (loop $cl
      (br_if $cd (i32.ge_u (local.get $k) (i32.const 2016)))
      (i32.store offset=16 (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))) (i32.const -1))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $cl)))
  (i32.const 1))

;; a_set_frame(cx, cy, cz, half) (export): set the window, a cube of half-width half about (cx, cy, cz),
;; bohr, and turn framing on (SPEC_S4 section 5; referee `Mirror::a_set_frame`). Writes fcx @384,
;; fcy @392, fcz @400, fhalf @408, framed4 @368.
(func (export "a_set_frame") (param $cx f64) (param $cy f64) (param $cz f64) (param $half f64)
  (f64.store offset=384 (i32.const 0) (local.get $cx))
  (f64.store offset=392 (i32.const 0) (local.get $cy))
  (f64.store offset=400 (i32.const 0) (local.get $cz))
  (f64.store offset=408 (i32.const 0) (local.get $half))
  (i32.store offset=368 (i32.const 0) (i32.const 1)))

;; a_frame(nf) -> i32 (export): nf frames of 64 steps each, a boundary ($a_close) after each, then the
;; marks (SPEC_S4 section 5; referee `Mirror::a_frame`). Result: mark_count4; 0 with no scene.
;;   nf: frames, signed. Writes what $a_step, $a_close and $a_marks write.
(func (export "a_frame") (param $nf i32) (result i32)
  (local $f i32) (local $s i32)
  (if (i32.eqz (i32.load offset=320 (i32.const 0))) (then (return (i32.const 0))))
  (block $fd
    (loop $fl
      (br_if $fd (i32.ge_s (local.get $f) (local.get $nf)))
      (local.set $s (i32.const 0))
      (block $sd
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $s) (i32.const 64)))
          (call $a_step)
          (local.set $s (i32.add (local.get $s) (i32.const 1)))
          (br $sl)))
      (call $a_close)
      (local.set $f (i32.add (local.get $f) (i32.const 1)))
      (br $fl)))
  (call $a_marks)
  (i32.load offset=372 (i32.const 0)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 6: snapshot and getters

;; $a_peak() -> f64 (export "a_peak"): the largest peak over the live rows, slot order, from 0.0 (SPEC_S4
;; section 6; referee `Mirror::a_peak`); peak is a row's largest finite defect. Reads $ROWS4.
(func $a_peak (export "a_peak") (result f64)
  (local $s i32) (local $m f64) (local $rp i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $s) (i32.const 64)))
      (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $s) (i32.const 48))))
      (if (i32.load (local.get $rp))
        (then (local.set $m (f64.max (local.get $m) (f64.load offset=32 (local.get $rp))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l)))
  (local.get $m))

;; a_snapshot() (export): copy every atom's position to REF4 and ref_peak4 <- $a_peak (SPEC_S4 section 6;
;; referee `Mirror::a_snapshot`). REF4 and ref_peak4 survive a_init: the full run's snapshot is what the
;; framed run is read against (gate A5).
(func (export "a_snapshot")
  (local $i i32) (local $n i32) (local $p i32) (local $q i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (local.set $q (i32.add (global.get $REF4) (i32.mul (local.get $i) (i32.const 24))))
      (f64.store (local.get $q) (f64.load (local.get $p)))
      (f64.store offset=8 (local.get $q) (f64.load offset=8 (local.get $p)))
      (f64.store offset=16 (local.get $q) (f64.load offset=16 (local.get $p)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (f64.store offset=520 (i32.const 0) (call $a_peak)))

;; a_rms() -> f64 (export): the observed atoms' rms distance from the snapshot, bohr (SPEC_S4 section 6;
;; referee `Mirror::a_rms`): over atoms i ascending whose POS0 lies in the current window, d = the
;; minimum image from REF4[i] to p_i, sq = sq + ((dx dx + dy dy) + dz dz) from +0.0; sqrt(sq / count).
;; 0.0 with no scene; with no atom observed it is 0 / 0, a NaN.
(func (export "a_rms") (result f64)
  (local $i i32) (local $n i32) (local $cnt i32) (local $dx f64) (local $dy f64) (local $dz f64)
  (local $sq f64) (local $p i32) (local $q i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (if (i32.eqz (local.get $n)) (then (return (f64.const 0.0))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (if (call $a_inside (i32.add (global.get $POS0) (i32.mul (local.get $i) (i32.const 24))))
        (then
          (local.set $p (call $a_atom (local.get $i)))
          (local.set $q (i32.add (global.get $REF4) (i32.mul (local.get $i) (i32.const 24))))
          (local.set $dx (call $a_d1 (f64.load (local.get $q)) (f64.load (local.get $p))))
          (local.set $dy (call $a_d1 (f64.load offset=8 (local.get $q)) (f64.load offset=8 (local.get $p))))
          (local.set $dz (call $a_d1 (f64.load offset=16 (local.get $q)) (f64.load offset=16 (local.get $p))))
          (local.set $sq
            (f64.add (local.get $sq)
              (f64.add
                (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                (f64.mul (local.get $dz) (local.get $dz)))))
          (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (f64.sqrt (f64.div (local.get $sq) (f64.convert_i32_u (local.get $cnt)))))

;; The getters below read one header field each (SPEC_S4 section 6; referee `Mirror::a_<name>`).
;; a_ref_peak() -> f64: ref_peak4, the snapshot's peak.
(func (export "a_ref_peak") (result f64) (f64.load offset=520 (i32.const 0)))
;; a_dt() -> f64: dt4, the step in atomic time units, as the envelope set it.
(func (export "a_dt") (result f64) (f64.load offset=328 (i32.const 0)))
;; a_d_e() -> f64: the carried slot's well depth d_e, Ha; 0.0 with no scene.
(func (export "a_d_e") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=320 (i32.const 0)))
    (then (f64.const 0.0))
    (else (f64.load offset=16 (call $a_slot)))))
;; a_e_kin() -> f64: e_kin4, Ha.
(func (export "a_e_kin") (result f64) (f64.load offset=416 (i32.const 0)))
;; a_e_pair() -> f64: e_pair4, Ha.
(func (export "a_e_pair") (result f64) (f64.load offset=424 (i32.const 0)))
;; a_work() -> f64: work4, work.acuity, the energy handed across the window, Ha.
(func (export "a_work") (result f64) (f64.load offset=432 (i32.const 0)))
;; a_drift_peak() -> f64: drift_peak4, the largest drift of the closed energy ledger, Ha.
(func (export "a_drift_peak") (result f64) (f64.load offset=512 (i32.const 0)))
;; a_mom_peak() -> f64: mom_peak4, the largest momentum residual at a boundary.
(func (export "a_mom_peak") (result f64) (f64.load offset=496 (i32.const 0)))

;; a_mom_bound() -> f64 (export): the momentum residual's bound (SPEC_S4 section 6, `sim.rs:1647`;
;; referee `Mirror::a_mom_bound`): ((8.0 f64(max(steps4, 1))) 2^-52) max(p_scale, 1e-12), with p_scale =
;; sum over atoms i ascending from +0.0 of m4 sqrt((vx vx + vy vy) + vz vz). 0.0 with no scene.
;; Reads n4, m4, steps4, $ATOMS4. Must not break: the product's grouping as written.
(func (export "a_mom_bound") (result f64)
  (local $i i32) (local $n i32) (local $s f64) (local $p i32) (local $st i64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (if (i32.eqz (local.get $n)) (then (return (f64.const 0.0))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (local.set $s
        (f64.add (local.get $s)
          (f64.mul (f64.load offset=336 (i32.const 0))
            (f64.sqrt
              (f64.add
                (f64.add
                  (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))
                  (f64.mul (f64.load offset=32 (local.get $p)) (f64.load offset=32 (local.get $p))))
                (f64.mul (f64.load offset=40 (local.get $p)) (f64.load offset=40 (local.get $p))))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.set $st (i64.load offset=352 (i32.const 0)))
  (if (i64.lt_s (local.get $st) (i64.const 1)) (then (local.set $st (i64.const 1))))
  (f64.mul
    (f64.mul (f64.mul (f64.const 8.0) (f64.convert_i64_s (local.get $st))) (f64.const 0x1p-52))
    (f64.max (local.get $s) (f64.const 1e-12))))

;; a_n() -> i32: n4, atoms in the scene (0 none).
(func (export "a_n") (result i32) (i32.load offset=320 (i32.const 0)))
;; a_live() -> i32: live4, live composite rows.
(func (export "a_live") (result i32) (i32.load offset=376 (i32.const 0)))
;; a_refusals() -> i32: refusals4, frames whose face cut a live row (once per step).
(func (export "a_refusals") (result i32) (i32.load offset=464 (i32.const 0)))
;; a_init_refusals() -> i32: init_refusals4, refused a_init calls.
(func (export "a_init_refusals") (result i32) (i32.load offset=468 (i32.const 0)))
;; a_steps() -> i64: steps4, steps taken.
(func (export "a_steps") (result i64) (i64.load offset=352 (i32.const 0)))
;; a_fine() -> i64: fine4, pairs evaluated under a window.
(func (export "a_fine") (result i64) (i64.load offset=440 (i32.const 0)))
;; a_skip() -> i64: skip4, pairs skipped under a window (Skip and Out).
(func (export "a_skip") (result i64) (i64.load offset=448 (i32.const 0)))
;; a_transitions() -> i64: trans4, atoms coarsened or refined.
(func (export "a_transitions") (result i64) (i64.load offset=456 (i32.const 0)))

;; a_atoms_digest() -> i64 (export): FNV-1a 64 over ATOMS4 [0, n4 x 48) (SPEC_S4 section 6).
(func (export "a_atoms_digest") (result i64)
  (call $a_fnv (global.get $ATOMS4) (i32.mul (i32.load offset=320 (i32.const 0)) (i32.const 48))))

;; a_marks_digest() -> i64 (export): FNV-1a 64 over MARKS4 [0, mark_count4 x 52) (SPEC_S4 section 6).
(func (export "a_marks_digest") (result i64)
  (call $a_fnv (global.get $MARKS4) (i32.mul (i32.load offset=372 (i32.const 0)) (i32.const 52))))
