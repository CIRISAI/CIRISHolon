;; =====================================================================================================
;; q1_charge.wat -- tier Q1, charge on the walk's links.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The walk of S1, with something written on every link between two neighbouring sites. Each link holds
;;   a turn, and the part of a pattern that crosses the link is turned by it, by more for a larger charge.
;;   Each link also holds a field of its own, and whatever charge crosses the link is taken off that
;;   field. So the field that leaves a site always equals the charge that stands there. Up to sixteen
;;   patterns walk at once in the same links, all in whole numbers, and the books close to the unit.
;;
;; WHY IT EXISTS.
;;   The plasma tiers need a walk whose links carry charge that is accounted for by tests that can fail
;;   (briefs/CHARGE.md part 1; through B7b, A7b and B11 it serves M4's common cone). It is a build, so it
;;   has a brief and no stake. gateq1.mjs reads it: G1 bits, G2 the residual, G3 the law and the deposit,
;;   G4 the transformation, G5 no field, G6 the twist, G7 the refusals, G8 the hands, G9 the regime and
;;   the cost.
;;
;; LADDER AND STRAIGHT LINE.
;;   No rung of its own. Straight line steps 1 to 3: one cell a frame, the frame's five sub-steps, the
;;   beat of three frames with the directions turned one place, and charge counted in thirds.
;;
;; LEAN (lean/CIRISHolon/).
;;   StraightLine.lean, `frame`: the five sub-steps of frame r; $q_five runs them.
;;   LinkField.lean, `linkHop`: the sub-step in a link field, the forward part turned with a plus and the
;;     back part with a minus; $q_sums, $q_move, $q_run0, $q_run1, $q_run2. `linkHop_gauge`: the sites and the
;;     links transformed together give the transformed step; $q_gauge makes the transformation.
;;     `gauss_kept`: a step that takes its current off the links it crossed keeps the residual;
;;     $q_deposit takes it off.
;;   LinkLedger.lean, `gauss_kept_scaled`: values doubled and the ledger times 4 keep it too; $q_by_four.
;;   LinkKernel.lean, `deposit_x`, `deposit_y`, `deposit_z`: the sums $q_dep0, $q_dep1 and $q_dep2 square.
;;   LinkGauss.lean, `dressed_pair`: two opposite charges joined by a string solve Gauss's law; $q_string.
;;
;; SPEC.    engine/kernel/briefs/CHARGE.md part 4, Q1 to Q6.
;; REFEREE. engine/crates/holon-kernel-ref/src/charge.rs, `Charge::reset`, `lay`, `string`, `link`, `even`,
;;          `rand`, `flux`, `gauge`, `sub`, `frame`, `beat`, `gauss`, `norm`, `dig_x`, `dig_k`, `dig_e`, each
;;          for the export of its name. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat, which holds the layout in full).
;;   $HEADQ 0x0001000, 256 bytes: L @0, N @4, W @8, RES @12, C @16, SUBS @20, REF @24, LAST @28, i32 each;
;;          EMAX @32 i64; N3 @64 and ON @128, sixteen i32 each.
;;   $QX    0x1E00000, 16 x 0x80000 bytes: the fields, four i32 a site.
;;   $QXS   0x2600000, 0x80000 bytes: the target of a sub-step.
;;   $QK    0x2680000, 3 x 0x20000 bytes: the links' turns, one i32 a site.
;;   $QE    0x26E0000, 3 x 0x40000 bytes: the links' field, one i64 a site. It ends at $QEND.
;;   $QT    0x27A0000, 0x8000 bytes: a sub-step's sums of the links' turns, one byte a site.
;;   Nothing of another fragment is read.
;;
;; CALLS.     $sm64_at (01_splitmix.wat). Reads globals $HEADQ $QX $QXS $QK $QE $QT $QEND (00_memory.wat).
;; CALLED BY. nothing; the host calls the exports.
;; EXPORTS.   q_reset q_lay q_string q_link q_even q_rand q_flux q_gauge q_sub q_frame q_beat; the reads
;;            q_gauss q_norm q_w q_emax q_ref q_last q_dig_x q_dig_k q_dig_e.
;; CERTIFIED. engine/kernel/Q1_RESULTS.md; pinsq1.json, pinsq1.sha256; gateq1.mjs, plantsq1.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Whole numbers only: i32 for the fields and the links' turns, i64 for the ledger and every square. A
;;   sum of two components is formed in i32, widened, and only then squared. The ledger is multiplied by 4
;;   once a sub-step on axes 0 and 1, before any field's deposit; the links' sums are formed anew in every
;;   sub-step, before any field; a field's deposit is formed from the
;;   field as it stood before its move; every new value reads the field and never the scratch. A refused
;;   call writes REF and LAST and nothing else. A coordinate wraps by the side itself, never by a mask:
;;   the side is any whole number from 6 to 32. Whole-number sums do not depend on their order.
;;
;; CONSTANTS.
;;   shift 19: 0x80000 bytes a field; shift 17: 0x20000 an axis of $QK; shift 18: 0x40000 an axis of $QE.
;;   shifts 4, 3 and 2: 16 bytes a site of a field, 8 a link of $QE, 4 a link of $QK.
;;   28: the most halving sub-steps, W's bound (briefs/CHARGE.md part 2, the arithmetic of the stores).
;;   0x7fffffffffffffff: the largest i64, the ledger's bound.
;;   127: the most units of field a laying call leaves on a link: 2^63 over 4^28 is 128.
;;   24: the most units one string lays, the sixteen's own sum of sizes in thirds.
;;   $Q_FNV0 and 0x100000001b3: FNV-1a 64's offset basis and prime, as S1's digest has them.
;; =====================================================================================================

;; the start of every digest: FNV-1a 64's offset basis
(global $Q_FNV0 i64 (i64.const 0xcbf29ce484222325))

;; ---- where things are ---------------------------------------------------------------------------------

;; $q_x_at(s) -> i32: the address of field s (briefs/CHARGE.md Q1).
;;   s: the field, 0 to 15.
;; Result: a byte address.  Reads: nothing.  Writes: nothing.
;; Must not break: 0x80000 bytes a field, whatever the side.
(func $q_x_at (param $s i32) (result i32)
  (i32.add (global.get $QX) (i32.shl (local.get $s) (i32.const 19))))

;; $q_k_at(a) -> i32: the address of axis a's links' turns (Q1).
;;   a: the axis, 0 to 2.
;; Result: a byte address.  Reads: nothing.  Writes: nothing.
;; Must not break: 0x20000 bytes an axis, whatever the side.
(func $q_k_at (param $a i32) (result i32)
  (i32.add (global.get $QK) (i32.shl (local.get $a) (i32.const 17))))

;; $q_e_at(a) -> i32: the address of axis a's links' field (Q1).
;;   a: the axis, 0 to 2.
;; Result: a byte address.  Reads: nothing.  Writes: nothing.
;; Must not break: 0x40000 bytes an axis, whatever the side.
(func $q_e_at (param $a i32) (result i32)
  (i32.add (global.get $QE) (i32.shl (local.get $a) (i32.const 18))))

;; $q_stride(a) -> i32: how far apart in index two neighbours along axis a stand: 1, L or L x L (Q1).
;;   a: the axis, 0 to 2.
;; Result: a count of sites.  Reads: L.  Writes: nothing.
;; Must not break: the site's index is x + L (y + L z).
(func $q_stride (param $a i32) (result i32)
  (local $l i32)
  (local.set $l (i32.load offset=0 (global.get $HEADQ)))  ;; L
  (select
    (i32.const 1)
    (select (local.get $l) (i32.mul (local.get $l) (local.get $l)) (i32.eq (local.get $a) (i32.const 1)))
    (i32.eqz (local.get $a))))

;; $q_co(x, a) -> i32: the coordinate of site x along axis a (Q1). For the laying calls; the sub-step
;; counts its coordinate instead.
;;   x: a site's index.  a: the axis, 0 to 2.
;; Result: 0 to L - 1.  Reads: L.  Writes: nothing.
;; Must not break: the true quotient and remainder by the side.
(func $q_co (param $x i32) (param $a i32) (result i32)
  (i32.rem_u (i32.div_u (local.get $x) (call $q_stride (local.get $a)))
    (i32.load offset=0 (global.get $HEADQ))))

;; $q_wrap(c, d) -> i32: the coordinate d places up from c on a torus of side L (Q1). The one place a
;; coordinate goes round.
;;   c: a coordinate, 0 to L - 1.  d: the places, -2 to 2.
;; Result: 0 to L - 1.  Reads: L.  Writes: nothing.
;; Must not break: L taken or added once. The side is no power of two in general, so no mask does this.
(func $q_wrap (param $c i32) (param $d i32) (result i32)
  (local $l i32) (local $t i32)
  (local.set $l (i32.load offset=0 (global.get $HEADQ)))  ;; L
  (local.set $t (i32.add (local.get $c) (local.get $d)))
  (if (i32.lt_s (local.get $t) (i32.const 0)) (then (return (i32.add (local.get $t) (local.get $l)))))
  (if (i32.ge_s (local.get $t) (local.get $l)) (then (return (i32.sub (local.get $t) (local.get $l)))))
  (local.get $t))

;; $q_up(x, a) -> i32: the neighbour of site x up axis a (Q1). For the laying calls.
;;   x: a site's index.  a: the axis, 0 to 2.
;; Result: a site's index.  Reads: L.  Writes: nothing.
;; Must not break: the other two coordinates stay.
(func $q_up (param $x i32) (param $a i32) (result i32)
  (local $c i32)
  (local.set $c (call $q_co (local.get $x) (local.get $a)))
  (i32.add (local.get $x)
    (i32.mul (i32.sub (call $q_wrap (local.get $c) (i32.const 1)) (local.get $c)) (call $q_stride (local.get $a)))))

;; ---- the sub-step -------------------------------------------------------------------------------------

;; $q_four_run(p, end): multiply a run of links' field by 4 (Q2 step 1).
;;   p, end: byte addresses in $QE, the first link and the one past the last.
;; Reads and writes: $QE from p to end.
;; Must not break: every link of the run once.
(func $q_four_run (param $p i32) (param $end i32)
  ;; one pass is one link; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (i64.store (local.get $p) (i64.shl (i64.load (local.get $p)) (i64.const 2)))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $next))))

;; $q_by_four(): the ledger taken to the doubled values' scale: every link's field times 4 (Q2 step 1;
;; referee `Charge::step`; Lean `gauss_kept_scaled`).
;; Reads: L, N, $QE.  Writes: $QE.
;; Must not break: once a sub-step for all fields, on all three axes, before the first deposit.
(func $q_by_four
  (local $b i32) (local $p i32) (local $end i32) (local $plane i32)
  ;; the ledger is walked a plane of L x L links at a time, so that a small function is called often
  (local.set $plane (i32.shl (call $q_stride (i32.const 2)) (i32.const 3)))
  ;; one pass is one axis, 0 to 2; tested at the top
  (block $done
    (loop $axis
      (br_if $done (i32.ge_u (local.get $b) (i32.const 3)))
      (local.set $p (call $q_e_at (local.get $b)))
      (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=4 (global.get $HEADQ)) (i32.const 3))))  ;; N
      ;; one pass is one plane, in index order; tested at the top
      (block $full
        (loop $planes
          (br_if $full (i32.ge_u (local.get $p) (local.get $end)))
          (call $q_four_run (local.get $p) (i32.add (local.get $p) (local.get $plane)))
          (local.set $p (i32.add (local.get $p) (local.get $plane)))
          (br $planes)))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br $axis))))

;; $q_most_run(p, end, most) -> i64: the largest size of a link's field over a run, or most if that is
;; larger (Q2 step 4).
;;   p, end: byte addresses in $QE, the first link and the one past the last.  most: the largest so far.
;; Result: a size, 0 or more.  Reads: $QE from p to end.  Writes: nothing.
;; Must not break: the size and not the signed value.
(func $q_most_run (param $p i32) (param $end i32) (param $most i64) (result i64)
  (local $v i64) (local $sg i64)
  ;; one pass is one link; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      ;; sg is all ones for a negative field and 0 otherwise
      (local.set $v (i64.load (local.get $p)))
      (local.set $sg (i64.shr_s (local.get $v) (i64.const 63)))
      (local.set $v (i64.sub (i64.xor (local.get $v) (local.get $sg)) (local.get $sg)))
      (local.set $most (select (local.get $v) (local.get $most) (i64.gt_s (local.get $v) (local.get $most))))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $next)))
  (local.get $most))

;; $q_form_emax(): form EMAX, the largest size of a link's field over the three axes (Q2 step 4; referee
;; `Charge::form_emax`).
;; Reads: L, N, $QE.  Writes: EMAX.
;; Must not break: every link of every axis; refusal 5 stands on this number.
(func $q_form_emax
  (local $b i32) (local $p i32) (local $end i32) (local $plane i32) (local $most i64)
  (local.set $plane (i32.shl (call $q_stride (i32.const 2)) (i32.const 3)))
  ;; one pass is one axis, 0 to 2; tested at the top
  (block $done
    (loop $axis
      (br_if $done (i32.ge_u (local.get $b) (i32.const 3)))
      (local.set $p (call $q_e_at (local.get $b)))
      (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=4 (global.get $HEADQ)) (i32.const 3))))  ;; N
      ;; one pass is one plane of L x L links; tested at the top
      (block $full
        (loop $planes
          (br_if $full (i32.ge_u (local.get $p) (local.get $end)))
          (local.set $most (call $q_most_run (local.get $p) (i32.add (local.get $p) (local.get $plane)) (local.get $most)))
          (local.set $p (i32.add (local.get $p) (local.get $plane)))
          (br $planes)))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br $axis)))
  (i64.store offset=32 (global.get $HEADQ) (local.get $most)))  ;; EMAX

;; $q_dep0(e, end, f, r, q): take off a run of axis 0's links the charge that crosses them, for one place
;; of the hop (Q3, axis 0; referee `Charge::parts` and `Charge::current`; Lean `deposit_x`).
;;   e, end: byte addresses in $QE, the run's first link and the one past its last.
;;   f: byte address of the site whose upward part crosses the first link.  r: the same, the downward part.
;;   q: the field's charge in thirds, -3 to 3.
;; Reads: the field.  Writes: $QE from e to end.
;; Must not break: each sum of two components in i32, then widened, then squared; the factor 2.
(func $q_dep0 (param $e i32) (param $end i32) (param $f i32) (param $r i32) (param $q i64)
  (local $a i64) (local $b i64) (local $c i64) (local $d i64)
  ;; one pass is one link; its two sites step along with it; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $e) (local.get $end)))
      ;; what moves up is u + d at one site, what moves down is u - d at the other
      (local.set $a (i64.extend_i32_s (i32.add (i32.load offset=0 (local.get $f)) (i32.load offset=8 (local.get $f)))))
      (local.set $b (i64.extend_i32_s (i32.add (i32.load offset=4 (local.get $f)) (i32.load offset=12 (local.get $f)))))
      (local.set $c (i64.extend_i32_s (i32.sub (i32.load offset=0 (local.get $r)) (i32.load offset=8 (local.get $r)))))
      (local.set $d (i64.extend_i32_s (i32.sub (i32.load offset=4 (local.get $r)) (i32.load offset=12 (local.get $r)))))
      ;; twice the difference of the two squared sizes, times the charge, comes off the link
      (i64.store (local.get $e) (i64.sub (i64.load (local.get $e)) (i64.mul (local.get $q) (i64.shl
        (i64.sub (i64.add (i64.mul (local.get $a) (local.get $a)) (i64.mul (local.get $b) (local.get $b)))
                 (i64.add (i64.mul (local.get $c) (local.get $c)) (i64.mul (local.get $d) (local.get $d))))
        (i64.const 1)))))
      (local.set $e (i32.add (local.get $e) (i32.const 8)))
      (local.set $f (i32.add (local.get $f) (i32.const 16)))
      (local.set $r (i32.add (local.get $r) (i32.const 16)))
      (br $next))))

;; $q_dep1(e, end, f, r, q): the same for axis 1's links (Q3, axis 1; referee `Charge::parts` and
;; `Charge::current`; Lean `deposit_y`).
;;   e, end, f, r, q: as in $q_dep0.
;; Reads: the field.  Writes: $QE from e to end.
;; Must not break: as in $q_dep0; the upward part pairs u_re with d_im and u_im with minus d_re.
(func $q_dep1 (param $e i32) (param $end i32) (param $f i32) (param $r i32) (param $q i64)
  (local $a i64) (local $b i64) (local $c i64) (local $d i64)
  ;; one pass is one link; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $e) (local.get $end)))
      ;; what moves up, then what moves down with the two signs turned
      (local.set $a (i64.extend_i32_s (i32.add (i32.load offset=0 (local.get $f)) (i32.load offset=12 (local.get $f)))))
      (local.set $b (i64.extend_i32_s (i32.sub (i32.load offset=4 (local.get $f)) (i32.load offset=8 (local.get $f)))))
      (local.set $c (i64.extend_i32_s (i32.sub (i32.load offset=0 (local.get $r)) (i32.load offset=12 (local.get $r)))))
      (local.set $d (i64.extend_i32_s (i32.add (i32.load offset=4 (local.get $r)) (i32.load offset=8 (local.get $r)))))
      (i64.store (local.get $e) (i64.sub (i64.load (local.get $e)) (i64.mul (local.get $q) (i64.shl
        (i64.sub (i64.add (i64.mul (local.get $a) (local.get $a)) (i64.mul (local.get $b) (local.get $b)))
                 (i64.add (i64.mul (local.get $c) (local.get $c)) (i64.mul (local.get $d) (local.get $d))))
        (i64.const 1)))))
      (local.set $e (i32.add (local.get $e) (i32.const 8)))
      (local.set $f (i32.add (local.get $f) (i32.const 16)))
      (local.set $r (i32.add (local.get $r) (i32.const 16)))
      (br $next))))

;; $q_dep2(e, end, f, r, q): the same for axis 2's links (Q3, axis 2; referee `Charge::parts` and
;; `Charge::current`; Lean `deposit_z`).
;;   e, end, f, r, q: as in $q_dep0.
;; Reads: the field.  Writes: $QE from e to end.
;; Must not break: u alone moves up and d alone moves down, with no factor: this axis halves nothing.
(func $q_dep2 (param $e i32) (param $end i32) (param $f i32) (param $r i32) (param $q i64)
  (local $a i64) (local $b i64) (local $c i64) (local $d i64)
  ;; one pass is one link; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $e) (local.get $end)))
      (local.set $a (i64.load32_s offset=0 (local.get $f)))
      (local.set $b (i64.load32_s offset=4 (local.get $f)))
      (local.set $c (i64.load32_s offset=8 (local.get $r)))
      (local.set $d (i64.load32_s offset=12 (local.get $r)))
      (i64.store (local.get $e) (i64.sub (i64.load (local.get $e)) (i64.mul (local.get $q)
        (i64.sub (i64.add (i64.mul (local.get $a) (local.get $a)) (i64.mul (local.get $b) (local.get $b)))
                 (i64.add (i64.mul (local.get $c) (local.get $c)) (i64.mul (local.get $d) (local.get $d)))))))
      (local.set $e (i32.add (local.get $e) (i32.const 8)))
      (local.set $f (i32.add (local.get $f) (i32.const 16)))
      (local.set $r (i32.add (local.get $r) (i32.const 16)))
      (br $next))))

;; $q_run_len(st, c) -> i32: how many sites in a row, from one with coordinate c, reach their neighbours
;; by the same distances in memory (Q1: the wrap changes one coordinate). Along axes 1 and 2 that is the
;; whole stretch of the coordinate. Along axis 0 it is one site at either edge, and the L - 4 sites
;; between the two edges at once.
;;   st: the axis's stride.  c: the coordinate, 0 to L - 1.
;; Result: a count of sites, 1 or more, since L is 6 or more.  Reads: L.  Writes: nothing.
;; Must not break: no site within two of an edge shares a run along axis 0, since a hop is two at most.
(func $q_run_len (param $st i32) (param $c i32) (result i32)
  (select
    (i32.sub (i32.load offset=0 (global.get $HEADQ)) (i32.const 4))  ;; L
    (local.get $st)
    (i32.and (i32.eq (local.get $st) (i32.const 1)) (i32.eq (local.get $c) (i32.const 2)))))

;; $q_next_co(st, c) -> i32: the coordinate at the start of the run after this one (Q1).
;;   st: the axis's stride.  c: the coordinate the run started at.
;; Result: 0 to L - 1; past the last it is 0 again.  Reads: L.  Writes: nothing.
;; Must not break: it agrees with $q_run_len: the axis-0 run from 2 ends before L - 2.
(func $q_next_co (param $st i32) (param $c i32) (result i32)
  (local.set $c (i32.add (local.get $c)
    (select (call $q_run_len (local.get $st) (local.get $c)) (i32.const 1) (i32.eq (local.get $st) (i32.const 1)))))
  (select (i32.const 0) (local.get $c) (i32.eq (local.get $c) (i32.load offset=0 (global.get $HEADQ)))))  ;; L

;; $q_deposit(s, a, n): THE DEPOSIT. The charge field s carries across axis a's links in a hop of n comes
;; off those links' field (Q3; referee `Charge::current`; Lean `gauss_kept`).
;;   s: the field, 0 to 15.  a: the axis, 0 to 2.  n: the hop, 1 or 2 half-cells.
;; Reads: L, N, N3[s], field s.  Writes: $QE's axis a.
;; Must not break: it runs before the field moves. A link's turn does not enter: it keeps the density.
(func $q_deposit (param $s i32) (param $a i32) (param $n i32)
  (local $j i32) (local $y i32) (local $c i32) (local $st i32) (local $len i32) (local $x i32) (local $e i32)
  (local $f i32) (local $r i32) (local $end i32) (local $q i64)
  (local.set $q (i64.load32_s offset=64 (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2)))))  ;; N3[s]
  (local.set $st (call $q_stride (local.get $a)))
  (local.set $x (call $q_x_at (local.get $s)))
  ;; one pass is one place j of the hop, 0 to n - 1: the part from j below and the part from j + 1 above;
  ;; tested at the top
  (block $done
    (loop $place
      (br_if $done (i32.ge_u (local.get $j) (local.get $n)))
      (local.set $y (i32.const 0))
      (local.set $c (i32.const 0))
      ;; one pass is one run of links, in index order; tested at the top
      (block $full
        (loop $runs
          (br_if $full (i32.ge_u (local.get $y) (i32.load offset=4 (global.get $HEADQ))))  ;; N
          (local.set $len (call $q_run_len (local.get $st) (local.get $c)))
          (local.set $e (i32.add (call $q_e_at (local.get $a)) (i32.shl (local.get $y) (i32.const 3))))
          (local.set $end (i32.add (local.get $e) (i32.shl (local.get $len) (i32.const 3))))
          (local.set $f (i32.add (local.get $x) (i32.shl (i32.add (local.get $y) (i32.mul (local.get $st)
            (i32.sub (call $q_wrap (local.get $c) (i32.sub (i32.const 0) (local.get $j))) (local.get $c)))) (i32.const 4))))
          (local.set $r (i32.add (local.get $x) (i32.shl (i32.add (local.get $y) (i32.mul (local.get $st)
            (i32.sub (call $q_wrap (local.get $c) (i32.add (local.get $j) (i32.const 1))) (local.get $c)))) (i32.const 4))))
          (if (i32.eqz (local.get $a))
            (then (call $q_dep0 (local.get $e) (local.get $end) (local.get $f) (local.get $r) (local.get $q)))
            (else (if (i32.eq (local.get $a) (i32.const 1))
              (then (call $q_dep1 (local.get $e) (local.get $end) (local.get $f) (local.get $r) (local.get $q)))
              (else (call $q_dep2 (local.get $e) (local.get $end) (local.get $f) (local.get $r) (local.get $q))))))
          (local.set $y (i32.add (local.get $y) (local.get $len)))
          (local.set $c (call $q_next_co (local.get $st) (local.get $c)))
          (br $runs)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $place))))

;; $q_run0(o, end, m, p, t, qf, qb): THE TRAVEL along axis 0 for a run of sites
;; (Q2 step 3, axis 0; referee `Charge::step`; Lean `linkHop`, `two_half_x`).
;;   o, end: byte addresses in $QXS, the run's first site and the one past its last.
;;   m, p: byte addresses in the field, the first site's neighbours n below and n above.
;;   t: byte address in $QT, the first site's byte: the turns of the links the part from below crosses in
;;     its low two bits, and those the part from above crosses in the next two.
;;   qf: the charge the part from below turns with, in thirds.  qb: the same from above, with a minus.
;; Reads: the field, $QT.  Writes: $QXS from o to end.
;; Must not break: the turn is the same on u and on d, so it is taken on their sum, once a part, and the
;; bits are those of the sum of the turned parts. A quarter turn is a swap and two signs, with no branch.
(func $q_run0 (param $o i32) (param $end i32) (param $m i32) (param $p i32)
              (param $t i32) (param $qf i32) (param $qb i32)
  (local $e i32) (local $sr i32) (local $si i32) (local $re i32) (local $im i32)
  (local $t1r i32) (local $t1i i32) (local $t2r i32) (local $t2i i32)
  ;; one pass is one site; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $o) (local.get $end)))
      ;; from below: u + d, turned by the links it crosses. sr is all ones for one or two quarter turns,
      ;; si for two or three; an odd count swaps the two parts
      (local.set $e (i32.and (i32.mul (local.get $qf)
        (i32.load8_u (local.get $t))) (i32.const 3)))
      (local.set $sr (i32.sub (i32.const 0) (i32.and (i32.shr_u (i32.add (local.get $e) (i32.const 1)) (i32.const 1)) (i32.const 1))))
      (local.set $si (i32.sub (i32.const 0) (i32.shr_u (local.get $e) (i32.const 1))))
      (local.set $e (i32.and (local.get $e) (i32.const 1)))
      (local.set $re (i32.add (i32.load offset=0 (local.get $m)) (i32.load offset=8 (local.get $m))))
      (local.set $im (i32.add (i32.load offset=4 (local.get $m)) (i32.load offset=12 (local.get $m))))
      (local.set $t1r (i32.sub (i32.xor (select (local.get $im) (local.get $re) (local.get $e)) (local.get $sr)) (local.get $sr)))
      (local.set $t1i (i32.sub (i32.xor (select (local.get $re) (local.get $im) (local.get $e)) (local.get $si)) (local.get $si)))
      ;; from above: u - d, turned the other way
      (local.set $e (i32.and (i32.mul (local.get $qb)
        (i32.shr_u (i32.load8_u (local.get $t)) (i32.const 2))) (i32.const 3)))
      (local.set $sr (i32.sub (i32.const 0) (i32.and (i32.shr_u (i32.add (local.get $e) (i32.const 1)) (i32.const 1)) (i32.const 1))))
      (local.set $si (i32.sub (i32.const 0) (i32.shr_u (local.get $e) (i32.const 1))))
      (local.set $e (i32.and (local.get $e) (i32.const 1)))
      (local.set $re (i32.sub (i32.load offset=0 (local.get $p)) (i32.load offset=8 (local.get $p))))
      (local.set $im (i32.sub (i32.load offset=4 (local.get $p)) (i32.load offset=12 (local.get $p))))
      (local.set $t2r (i32.sub (i32.xor (select (local.get $im) (local.get $re) (local.get $e)) (local.get $sr)) (local.get $sr)))
      (local.set $t2i (i32.sub (i32.xor (select (local.get $re) (local.get $im) (local.get $e)) (local.get $si)) (local.get $si)))
      ;; the site's new values: u is the sum of the two parts and d their difference
      (i32.store offset=0 (local.get $o) (i32.add (local.get $t1r) (local.get $t2r)))
      (i32.store offset=4 (local.get $o) (i32.add (local.get $t1i) (local.get $t2i)))
      (i32.store offset=8 (local.get $o) (i32.sub (local.get $t1r) (local.get $t2r)))
      (i32.store offset=12 (local.get $o) (i32.sub (local.get $t1i) (local.get $t2i)))
      (local.set $o (i32.add (local.get $o) (i32.const 16)))
      (local.set $m (i32.add (local.get $m) (i32.const 16)))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $next))))

;; $q_run1(o, end, m, p, t, qf, qb): THE TRAVEL along axis 1 for a run of sites
;; (Q2 step 3, axis 1; referee `Charge::step`; Lean `linkHop`, `two_half_y`).
;;   the parameters are $q_run0's.
;; Reads: the field, $QT.  Writes: $QXS from o to end.
;; Must not break: as in $q_run0. Here p is u_re + d_im and u_im - d_re from below, q is u_re - d_im and
;; u_im + d_re from above; the new u is p + q, and the new d is q_im - p_im and p_re - q_re.
(func $q_run1 (param $o i32) (param $end i32) (param $m i32) (param $p i32)
              (param $t i32) (param $qf i32) (param $qb i32)
  (local $e i32) (local $sr i32) (local $si i32) (local $re i32) (local $im i32)
  (local $pre i32) (local $pim i32) (local $qre i32) (local $qim i32)
  ;; one pass is one site: the part from below and its turn, the part from above and its turn, the four
  ;; new values; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $o) (local.get $end)))
      (local.set $e (i32.and (i32.mul (local.get $qf)
        (i32.load8_u (local.get $t))) (i32.const 3)))
      (local.set $sr (i32.sub (i32.const 0) (i32.and (i32.shr_u (i32.add (local.get $e) (i32.const 1)) (i32.const 1)) (i32.const 1))))
      (local.set $si (i32.sub (i32.const 0) (i32.shr_u (local.get $e) (i32.const 1))))
      (local.set $e (i32.and (local.get $e) (i32.const 1)))
      (local.set $re (i32.add (i32.load offset=0 (local.get $m)) (i32.load offset=12 (local.get $m))))
      (local.set $im (i32.sub (i32.load offset=4 (local.get $m)) (i32.load offset=8 (local.get $m))))
      (local.set $pre (i32.sub (i32.xor (select (local.get $im) (local.get $re) (local.get $e)) (local.get $sr)) (local.get $sr)))
      (local.set $pim (i32.sub (i32.xor (select (local.get $re) (local.get $im) (local.get $e)) (local.get $si)) (local.get $si)))
      (local.set $e (i32.and (i32.mul (local.get $qb)
        (i32.shr_u (i32.load8_u (local.get $t)) (i32.const 2))) (i32.const 3)))
      (local.set $sr (i32.sub (i32.const 0) (i32.and (i32.shr_u (i32.add (local.get $e) (i32.const 1)) (i32.const 1)) (i32.const 1))))
      (local.set $si (i32.sub (i32.const 0) (i32.shr_u (local.get $e) (i32.const 1))))
      (local.set $e (i32.and (local.get $e) (i32.const 1)))
      (local.set $re (i32.sub (i32.load offset=0 (local.get $p)) (i32.load offset=12 (local.get $p))))
      (local.set $im (i32.add (i32.load offset=4 (local.get $p)) (i32.load offset=8 (local.get $p))))
      (local.set $qre (i32.sub (i32.xor (select (local.get $im) (local.get $re) (local.get $e)) (local.get $sr)) (local.get $sr)))
      (local.set $qim (i32.sub (i32.xor (select (local.get $re) (local.get $im) (local.get $e)) (local.get $si)) (local.get $si)))
      (i32.store offset=0 (local.get $o) (i32.add (local.get $pre) (local.get $qre)))
      (i32.store offset=4 (local.get $o) (i32.add (local.get $pim) (local.get $qim)))
      (i32.store offset=8 (local.get $o) (i32.sub (local.get $qim) (local.get $pim)))
      (i32.store offset=12 (local.get $o) (i32.sub (local.get $pre) (local.get $qre)))
      (local.set $o (i32.add (local.get $o) (i32.const 16)))
      (local.set $m (i32.add (local.get $m) (i32.const 16)))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $next))))

;; $q_run2(o, end, m, p, t, qf, qb): THE TRAVEL along axis 2 for a run of sites
;; (Q2 step 3, axis 2; referee `Charge::step`; Lean `linkHop`, `half_z`).
;;   the parameters are $q_run0's.
;; Reads: the field, $QT.  Writes: $QXS from o to end.
;; Must not break: u comes whole from below and d whole from above, each turned; nothing is doubled.
(func $q_run2 (param $o i32) (param $end i32) (param $m i32) (param $p i32)
              (param $t i32) (param $qf i32) (param $qb i32)
  (local $e i32) (local $sr i32) (local $si i32) (local $re i32) (local $im i32)
  ;; one pass is one site; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $o) (local.get $end)))
      ;; u from below
      (local.set $e (i32.and (i32.mul (local.get $qf)
        (i32.load8_u (local.get $t))) (i32.const 3)))
      (local.set $sr (i32.sub (i32.const 0) (i32.and (i32.shr_u (i32.add (local.get $e) (i32.const 1)) (i32.const 1)) (i32.const 1))))
      (local.set $si (i32.sub (i32.const 0) (i32.shr_u (local.get $e) (i32.const 1))))
      (local.set $e (i32.and (local.get $e) (i32.const 1)))
      (local.set $re (i32.load offset=0 (local.get $m)))
      (local.set $im (i32.load offset=4 (local.get $m)))
      (i32.store offset=0 (local.get $o) (i32.sub (i32.xor (select (local.get $im) (local.get $re) (local.get $e)) (local.get $sr)) (local.get $sr)))
      (i32.store offset=4 (local.get $o) (i32.sub (i32.xor (select (local.get $re) (local.get $im) (local.get $e)) (local.get $si)) (local.get $si)))
      ;; d from above
      (local.set $e (i32.and (i32.mul (local.get $qb)
        (i32.shr_u (i32.load8_u (local.get $t)) (i32.const 2))) (i32.const 3)))
      (local.set $sr (i32.sub (i32.const 0) (i32.and (i32.shr_u (i32.add (local.get $e) (i32.const 1)) (i32.const 1)) (i32.const 1))))
      (local.set $si (i32.sub (i32.const 0) (i32.shr_u (local.get $e) (i32.const 1))))
      (local.set $e (i32.and (local.get $e) (i32.const 1)))
      (local.set $re (i32.load offset=8 (local.get $p)))
      (local.set $im (i32.load offset=12 (local.get $p)))
      (i32.store offset=8 (local.get $o) (i32.sub (i32.xor (select (local.get $im) (local.get $re) (local.get $e)) (local.get $sr)) (local.get $sr)))
      (i32.store offset=12 (local.get $o) (i32.sub (i32.xor (select (local.get $re) (local.get $im) (local.get $e)) (local.get $si)) (local.get $si)))
      (local.set $o (i32.add (local.get $o) (i32.const 16)))
      (local.set $m (i32.add (local.get $m) (i32.const 16)))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $next))))

;; $q_sum_run(t, end, f0, f1, hf, b0, b1, hb): the links' sums of a run of sites (Q2 step 2; referee
;; `Charge::step`, its kf and kb).
;;   t, end: byte addresses in $QT, the run's first site and the one past its last.
;;   f0, f1: byte addresses in $QK, the two links the part from below crosses to reach the first site.
;;   hf: all ones when the hop crosses the second, 0 when it does not.  b0, b1, hb: the same from above.
;; Reads: $QK.  Writes: $QT from t to end.
;; Must not break: each sum modulo four, since a turn times a whole charge is read modulo four; the part
;; from below in the low two bits, the part from above in the next two.
(func $q_sum_run (param $t i32) (param $end i32) (param $f0 i32) (param $f1 i32) (param $hf i32)
                 (param $b0 i32) (param $b1 i32) (param $hb i32)
  ;; one pass is one site; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $t) (local.get $end)))
      (i32.store8 (local.get $t) (i32.or
        (i32.and (i32.add (i32.load (local.get $f0)) (i32.and (i32.load (local.get $f1)) (local.get $hf))) (i32.const 3))
        (i32.shl (i32.and (i32.add (i32.load (local.get $b0)) (i32.and (i32.load (local.get $b1)) (local.get $hb))) (i32.const 3)) (i32.const 2))))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (local.set $f0 (i32.add (local.get $f0) (i32.const 4)))
      (local.set $f1 (i32.add (local.get $f1) (i32.const 4)))
      (local.set $b0 (i32.add (local.get $b0) (i32.const 4)))
      (local.set $b1 (i32.add (local.get $b1) (i32.const 4)))
      (br $next))))

;; $q_sums(a, n): the turns of the links each part crosses to reach each site, once a sub-step for all
;; fields (Q2 step 2; referee `Charge::step`, its kf and kb; Lean `linkHop`).
;;   a: the axis, 0 to 2.  n: the hop, 1 or 2 half-cells.
;; Reads: L, N, $QK's axis a.  Writes: $QT, one byte a site of the torus.
;; Must not break: the part from below crosses the n links from its own site up; the part from above
;; crosses the n links from the arrival site up. It runs in every sub-step, before the first field.
(func $q_sums (param $a i32) (param $n i32)
  (local $y i32) (local $c i32) (local $st i32) (local $len i32) (local $k i32) (local $hf i32) (local $hb i32)
  (local $f0 i32) (local $f1 i32) (local $b0 i32) (local $b1 i32)
  (local.set $st (call $q_stride (local.get $a)))
  (local.set $k (call $q_k_at (local.get $a)))
  ;; all ones when the hop crosses a second link: for the part from below, then for the part from above
  (local.set $hf (i32.sub (i32.const 1) (local.get $n)))
  (local.set $hb (i32.sub (i32.const 1) (local.get $n)))
  ;; one pass is one run of sites, in index order; tested at the top
  (block $done
    (loop $runs
      (br_if $done (i32.ge_u (local.get $y) (i32.load offset=4 (global.get $HEADQ))))  ;; N
      (local.set $len (call $q_run_len (local.get $st) (local.get $c)))
      ;; the coordinates of the links crossed: from the site n below, and from this site
      (local.set $f0 (call $q_wrap (local.get $c) (i32.sub (i32.const 0) (local.get $n))))
      (local.set $f1 (call $q_wrap (local.get $f0) (i32.const 1)))
      (local.set $b0 (local.get $c))
      (local.set $b1 (call $q_wrap (local.get $b0) (i32.const 1)))
      (call $q_sum_run
        (i32.add (global.get $QT) (local.get $y))
        (i32.add (global.get $QT) (i32.add (local.get $y) (local.get $len)))
        (call $q_place (local.get $k) (local.get $y) (local.get $f0) (local.get $c) (local.get $st) (i32.const 2))
        (call $q_place (local.get $k) (local.get $y) (local.get $f1) (local.get $c) (local.get $st) (i32.const 2))
        (local.get $hf)
        (call $q_place (local.get $k) (local.get $y) (local.get $b0) (local.get $c) (local.get $st) (i32.const 2))
        (call $q_place (local.get $k) (local.get $y) (local.get $b1) (local.get $c) (local.get $st) (i32.const 2))
        (local.get $hb))
      (local.set $y (i32.add (local.get $y) (local.get $len)))
      (local.set $c (call $q_next_co (local.get $st) (local.get $c)))
      (br $runs))))

;; $q_move(s, a, n): THE TRAVEL of field s along axis a by n half-cells, into the scratch (Q2 step 3;
;; referee `Charge::step`; Lean `linkHop`).
;;   s: the field, 0 to 15.  a: the axis, 0 to 2.  n: the hop, 1 or 2.
;; Reads: L, N, N3[s], field s, $QT.  Writes: $QXS, every site of the torus.
;; Must not break: $QT holds this sub-step's sums. A site's byte is at the arrival site for both parts;
;; the part from above turns the other way.
(func $q_move (param $s i32) (param $a i32) (param $n i32)
  (local $y i32) (local $c i32) (local $st i32) (local $len i32) (local $x i32) (local $q i32) (local $qb i32)
  (local $o i32) (local $end i32) (local $m i32) (local $p i32) (local $t i32)
  (local.set $st (call $q_stride (local.get $a)))
  (local.set $x (call $q_x_at (local.get $s)))
  ;; the charge, for the part from below and with a minus for the part from above
  (local.set $q (i32.load offset=64 (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2)))))  ;; N3[s]
  (local.set $qb (i32.sub (i32.const 0) (local.get $q)))
  ;; one pass is one run of sites, in index order; tested at the top
  (block $done
    (loop $runs
      (br_if $done (i32.ge_u (local.get $y) (i32.load offset=4 (global.get $HEADQ))))  ;; N
      (local.set $len (call $q_run_len (local.get $st) (local.get $c)))
      ;; the two sites the parts come from, by coordinate and then by address
      (local.set $m (call $q_wrap (local.get $c) (i32.sub (i32.const 0) (local.get $n))))
      (local.set $p (call $q_wrap (local.get $c) (local.get $n)))
      (local.set $m (call $q_place (local.get $x) (local.get $y) (local.get $m) (local.get $c) (local.get $st) (i32.const 4)))
      (local.set $p (call $q_place (local.get $x) (local.get $y) (local.get $p) (local.get $c) (local.get $st) (i32.const 4)))
      ;; the arrival sites' places in the scratch, and their bytes of the links' sums
      (local.set $o (i32.add (global.get $QXS) (i32.shl (local.get $y) (i32.const 4))))
      (local.set $end (i32.add (local.get $o) (i32.shl (local.get $len) (i32.const 4))))
      (local.set $t (i32.add (global.get $QT) (local.get $y)))
      (if (i32.eqz (local.get $a))
        (then (call $q_run0 (local.get $o) (local.get $end) (local.get $m) (local.get $p) (local.get $t) (local.get $q) (local.get $qb)))
        (else (if (i32.eq (local.get $a) (i32.const 1))
          (then (call $q_run1 (local.get $o) (local.get $end) (local.get $m) (local.get $p) (local.get $t) (local.get $q) (local.get $qb)))
          (else (call $q_run2 (local.get $o) (local.get $end) (local.get $m) (local.get $p) (local.get $t) (local.get $q) (local.get $qb))))))
      (local.set $y (i32.add (local.get $y) (local.get $len)))
      (local.set $c (call $q_next_co (local.get $st) (local.get $c)))
      (br $runs))))

;; $q_place(base, y, c2, c, st, sh) -> i32: the address of site y with its coordinate c changed to c2 (Q1).
;;   base: an array's address.  y: a site's index.  c2, c: coordinates, 0 to L - 1.  st: the axis's stride.
;;   sh: the shift of the array's bytes a site.
;; Result: a byte address.  Reads: nothing.  Writes: nothing.
;; Must not break: only the one coordinate changes.
(func $q_place (param $base i32) (param $y i32) (param $c2 i32) (param $c i32) (param $st i32) (param $sh i32) (result i32)
  (i32.add (local.get $base) (i32.shl
    (i32.add (local.get $y) (i32.mul (i32.sub (local.get $c2) (local.get $c)) (local.get $st)))
    (local.get $sh))))

;; $q_copy_run(d, end, o): copy a run of sites from the scratch to a field (Q2 step 3, its last line).
;;   d, end: byte addresses in the field, the first site and the one past the last.  o: the scratch's.
;; Reads: $QXS.  Writes: the field from d to end.
;; Must not break: all sixteen bytes of every site.
(func $q_copy_run (param $d i32) (param $end i32) (param $o i32)
  ;; one pass is one site, u then d; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $d) (local.get $end)))
      (i64.store offset=0 (local.get $d) (i64.load offset=0 (local.get $o)))
      (i64.store offset=8 (local.get $d) (i64.load offset=8 (local.get $o)))
      (local.set $d (i32.add (local.get $d) (i32.const 16)))
      (local.set $o (i32.add (local.get $o) (i32.const 16)))
      (br $next))))

;; $q_copy(s): the scratch becomes field s (Q2 step 3, its last line).
;;   s: the field, 0 to 15.
;; Reads: L, N, $QXS.  Writes: field s, every site of the torus.
;; Must not break: it runs after the last site of the scratch is written.
(func $q_copy (param $s i32)
  (local $i i32) (local $n i32) (local $plane i32) (local $x i32)
  (local.set $x (call $q_x_at (local.get $s)))
  (local.set $n (i32.shl (i32.load offset=4 (global.get $HEADQ)) (i32.const 4)))  ;; N
  (local.set $plane (i32.shl (call $q_stride (i32.const 2)) (i32.const 4)))
  ;; one pass is one plane of L x L sites; tested at the top
  (block $done
    (loop $planes
      (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
      (call $q_copy_run (i32.add (local.get $x) (local.get $i))
        (i32.add (i32.add (local.get $x) (local.get $i)) (local.get $plane))
        (i32.add (global.get $QXS) (local.get $i)))
      (local.set $i (i32.add (local.get $i) (local.get $plane)))
      (br $planes))))

;; $q_step(a, n): one sub-step of every laid field, with its deposit, the checks already made (Q2;
;; referee `Charge::step`; Lean `linkHop`, `gauss_kept_scaled`).
;;   a: the axis, 0 to 2.  n: the hop, 1 or 2 half-cells.
;; Reads: the words, the laid fields, $QK, $QE.  Writes: the laid fields, $QXS, $QT, $QE, W, EMAX, SUBS.
;; Must not break: the order. The ledger times 4 and W up by one, once, on axes 0 and 1; the links' sums,
;; once; then for each laid field, 0 to 15, THE DEPOSIT, THE TRAVEL and the copy; then EMAX; then SUBS.
(func $q_step (param $a i32) (param $n i32)
  (local $s i32)
  ;; the loop's one pass is one field; tested at the top
  (if (i32.lt_u (local.get $a) (i32.const 2)) (then
    (call $q_by_four)
    (i32.store offset=8 (global.get $HEADQ) (i32.add (i32.load offset=8 (global.get $HEADQ)) (i32.const 1)))))
  (call $q_sums (local.get $a) (local.get $n))
  (block $done
    (loop $fields
      (br_if $done (i32.ge_u (local.get $s) (i32.const 16)))
      (if (i32.load offset=128 (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2)))) (then
        (call $q_deposit (local.get $s) (local.get $a) (local.get $n))
        (call $q_move (local.get $s) (local.get $a) (local.get $n))
        (call $q_copy (local.get $s))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $fields)))
  (call $q_form_emax)
  (i32.store offset=20 (global.get $HEADQ) (i32.add (i32.load offset=20 (global.get $HEADQ)) (i32.const 1))))  ;; SUBS

;; $q_five(r): one frame, its five sub-steps, the checks already made (Q5's rows of q_frame; Lean `frame`).
;;   r: the frame of the beat, 0 to 2: the directions turned r places.
;; Reads and writes: as $q_step.
;; Must not break: the hops 1 1 2 1 1 along the first, second, third, second and first direction.
(func $q_five (param $r i32)
  (local $b i32) (local $c i32)
  ;; the second and the third direction of this frame
  (local.set $b (i32.rem_u (i32.add (local.get $r) (i32.const 1)) (i32.const 3)))
  (local.set $c (i32.rem_u (i32.add (local.get $r) (i32.const 2)) (i32.const 3)))
  (call $q_step (local.get $r) (i32.const 1))
  (call $q_step (local.get $b) (i32.const 1))
  (call $q_step (local.get $c) (i32.const 2))
  (call $q_step (local.get $b) (i32.const 1))
  (call $q_step (local.get $r) (i32.const 1)))

;; ---- the residual -------------------------------------------------------------------------------------

;; $q_open_run(y, end, d0, d1, d2, on) -> i32: how many sites of a run are open: the field that leaves
;; the site is not the charge that stands there (Q4; referee `Charge::residual`; Lean `gauss_kept`).
;;   y, end: site indices, the run's first and the one past its last.
;;   d0, d1, d2: from a site to its neighbour one down each axis, in sites, the same over the run.
;;   on: one bit a laid field, field 0 lowest.
;; Result: a count of sites.  Reads: $QE, N3, the laid fields.  Writes: nothing.
;; Must not break: i64, wrapping; every site is counted, with no early end.
(func $q_open_run (param $y i32) (param $end i32) (param $d0 i32) (param $d1 i32) (param $d2 i32) (param $on i32) (result i32)
  (local $open i32) (local $e i32) (local $g i64) (local $left i32) (local $s i32) (local $p i32)
  (local $a i64) (local $b i64) (local $c i64) (local $d i64)
  (local.set $d0 (i32.shl (local.get $d0) (i32.const 3)))
  (local.set $d1 (i32.shl (local.get $d1) (i32.const 3)))
  (local.set $d2 (i32.shl (local.get $d2) (i32.const 3)))
  ;; one pass is one site; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $y) (local.get $end)))
      ;; what leaves the site up each axis less what comes in from below, axes 0, 1, 2
      (local.set $e (i32.add (call $q_e_at (i32.const 0)) (i32.shl (local.get $y) (i32.const 3))))
      (local.set $g (i64.sub (i64.load (local.get $e)) (i64.load (i32.add (local.get $e) (local.get $d0)))))
      (local.set $e (i32.add (call $q_e_at (i32.const 1)) (i32.shl (local.get $y) (i32.const 3))))
      (local.set $g (i64.add (local.get $g) (i64.sub (i64.load (local.get $e)) (i64.load (i32.add (local.get $e) (local.get $d1))))))
      (local.set $e (i32.add (call $q_e_at (i32.const 2)) (i32.shl (local.get $y) (i32.const 3))))
      (local.set $g (i64.add (local.get $g) (i64.sub (i64.load (local.get $e)) (i64.load (i32.add (local.get $e) (local.get $d2))))))
      ;; less each laid field's charge there; one pass is one field, the lowest bit left; tested at the top
      (local.set $left (local.get $on))
      (block $none
        (loop $fields
          (br_if $none (i32.eqz (local.get $left)))
          (local.set $s (i32.ctz (local.get $left)))
          (local.set $left (i32.and (local.get $left) (i32.sub (local.get $left) (i32.const 1))))
          (local.set $p (i32.add (call $q_x_at (local.get $s)) (i32.shl (local.get $y) (i32.const 4))))
          (local.set $a (i64.load32_s offset=0 (local.get $p)))
          (local.set $b (i64.load32_s offset=4 (local.get $p)))
          (local.set $c (i64.load32_s offset=8 (local.get $p)))
          (local.set $d (i64.load32_s offset=12 (local.get $p)))
          (local.set $g (i64.sub (local.get $g) (i64.mul
            (i64.load32_s offset=64 (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2))))
            (i64.add (i64.add (i64.mul (local.get $a) (local.get $a)) (i64.mul (local.get $b) (local.get $b)))
                     (i64.add (i64.mul (local.get $c) (local.get $c)) (i64.mul (local.get $d) (local.get $d)))))))
          (br $fields)))
      (local.set $open (i32.add (local.get $open) (i64.ne (local.get $g) (i64.const 0))))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $next)))
  (local.get $open))

;; $q_form_res(): form RES, the count of open sites (Q4; referee `Charge::form_res`).
;; Reads: L, ON, N3, $QE, the laid fields.  Writes: RES.
;; Must not break: every site of the torus; refusal 1 stands on this number.
(func $q_form_res
  (local $s i32) (local $on i32) (local $l i32) (local $j i32) (local $k i32) (local $y i32) (local $d1 i32) (local $d2 i32)
  (local $open i32)
  (local.set $l (i32.load offset=0 (global.get $HEADQ)))  ;; L
  ;; the laid fields as bits; one pass is one field; tested at the top
  (block $all
    (loop $fields
      (br_if $all (i32.ge_u (local.get $s) (i32.const 16)))
      (local.set $on (i32.or (local.get $on) (i32.shl
        (i32.load offset=128 (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2)))) (local.get $s))))  ;; ON[s]
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $fields)))
  ;; one pass is one row of L sites along axis 0, at coordinates j and k of axes 1 and 2; tested at the top
  (block $done
    (loop $rows
      (br_if $done (i32.ge_u (local.get $k) (local.get $l)))
      (local.set $d1 (i32.mul (i32.sub (call $q_wrap (local.get $j) (i32.const -1)) (local.get $j)) (local.get $l)))
      (local.set $d2 (i32.mul (i32.sub (call $q_wrap (local.get $k) (i32.const -1)) (local.get $k)) (call $q_stride (i32.const 2))))
      ;; the row's first site, whose neighbour down axis 0 is the row's last; then the rest of the row
      (local.set $open (i32.add (local.get $open) (call $q_open_run (local.get $y) (i32.add (local.get $y) (i32.const 1))
        (call $q_wrap (i32.const 0) (i32.const -1)) (local.get $d1) (local.get $d2) (local.get $on))))
      (local.set $open (i32.add (local.get $open) (call $q_open_run (i32.add (local.get $y) (i32.const 1)) (i32.add (local.get $y) (local.get $l))
        (i32.const -1) (local.get $d1) (local.get $d2) (local.get $on))))
      (local.set $y (i32.add (local.get $y) (local.get $l)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (if (i32.eq (local.get $j) (local.get $l)) (then
        (local.set $j (i32.const 0))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))))
      (br $rows)))
  (i32.store offset=12 (global.get $HEADQ) (local.get $open)))  ;; RES

;; ---- the calls' ends and their refusals ---------------------------------------------------------------

;; $q_end(code) -> i32: the end of a call (Q5, Q6; referee `Charge::end`).
;;   code: 0 for a call that was done, else why it was refused, 1 to 6.
;; Result: the code.  Reads: REF.  Writes: LAST, REF.
;; Must not break: a refused call writes these two words and no other byte.
(func $q_end (param $code i32) (result i32)
  (i32.store offset=28 (global.get $HEADQ) (local.get $code))  ;; LAST
  (i32.store offset=24 (global.get $HEADQ) (i32.add (i32.load offset=24 (global.get $HEADQ)) (i32.ne (local.get $code) (i32.const 0))))  ;; REF
  (local.get $code))

;; $q_laid() -> i32: the end of a laying call that was done (Q5; referee `Charge::laid`).
;; Result: 0.  Reads: the words, the laid fields, $QE.  Writes: EMAX, then RES, then LAST.
;; Must not break: that order.
(func $q_laid (result i32)
  (call $q_form_emax)
  (call $q_form_res)
  (call $q_end (i32.const 0)))

;; $q_out(v, lo, hi) -> i32: is an argument out of its range (Q6, code 3).
;;   v: the argument, signed.  lo, hi: the least and the most it takes.
;; Result: 1 when it is out, else 0.  Reads: nothing.  Writes: nothing.
;; Must not break: signed comparisons, both ends taken.
(func $q_out (param $v i32) (param $lo i32) (param $hi i32) (result i32)
  (i32.or (i32.lt_s (local.get $v) (local.get $lo)) (i32.gt_s (local.get $v) (local.get $hi))))

;; $q_unset() -> i32: is there no side yet (Q6, code 3).
;; Result: 1 before the first q_reset that was done, else 0.  Reads: L.  Writes: nothing.
;; Must not break: every call but q_reset and the reads asks this first.
(func $q_unset (result i32)
  (i32.eqz (i32.load offset=0 (global.get $HEADQ))))  ;; L

;; $q_site_out(site) -> i32: is a site off the torus (Q6, code 3).
;;   site: an index, signed.
;; Result: 1 when it is not 0 to N - 1, else 0.  Reads: N.  Writes: nothing.
;; Must not break: with no side set N is 0 and every site is out.
(func $q_site_out (param $site i32) (result i32)
  (call $q_out (local.get $site) (i32.const 0) (i32.sub (i32.load offset=4 (global.get $HEADQ)) (i32.const 1))))  ;; N

;; $q_late(held) -> i32: is a laying call out of its place (Q6, code 6).
;;   held: not 0 when the field to be laid is laid already; 0 for a call that lays no field.
;; Result: 1 after the first sub-step or when held, else 0.  Reads: SUBS.  Writes: nothing.
;; Must not break: the links and the starts stand still once the walk has moved.
(func $q_late (param $held i32) (result i32)
  (i32.or (i32.gt_u (i32.load offset=20 (global.get $HEADQ)) (i32.const 0)) (i32.ne (local.get $held) (i32.const 0))))  ;; SUBS

;; $q_look(h, c) -> i32: the look ahead of a stepping call: refusals 1, 2 and 5, in that order (Q6; the
;; bound is briefs/CHARGE.md part 2; referee `Charge::look`).
;;   h: the halving sub-steps the call takes, 0 to 10.  c: the most sub-steps it takes along one axis.
;; Result: the code of the first that applies, else 0.  Reads: RES, W, C, EMAX.  Writes: nothing.
;; Must not break: the call is refused whole or done whole; the shifts stand after the test on W, so
;; none passes 56.
(func $q_look (param $h i32) (param $c i32) (result i32)
  (local $v i32) (local $two i64) (local $lay i64)
  ;; 1. an open site
  (if (i32.load offset=12 (global.get $HEADQ)) (then (return (i32.const 1))))
  ;; 2. the values' range
  (local.set $v (i32.add (i32.load offset=8 (global.get $HEADQ)) (local.get $h)))  ;; W
  (if (i32.gt_u (local.get $v) (i32.const 28)) (then (return (i32.const 2))))
  ;; 5. the ledger's range: first what the call lays at most, then what stands on the links as well
  (local.set $two (i64.extend_i32_u (i32.shl (local.get $v) (i32.const 1))))
  (local.set $lay (i64.extend_i32_u (i32.mul (local.get $c) (i32.load offset=16 (global.get $HEADQ)))))  ;; C
  (if (i64.gt_s (local.get $lay) (i64.shr_u (i64.const 0x7fffffffffffffff) (local.get $two))) (then (return (i32.const 5))))
  (if (i64.gt_s (i64.load offset=32 (global.get $HEADQ))
        (i64.shr_u (i64.sub (i64.const 0x7fffffffffffffff) (i64.shl (local.get $lay) (local.get $two)))
          (i64.extend_i32_u (i32.shl (local.get $h) (i32.const 1)))))
    (then (return (i32.const 5))))
  (i32.const 0))

;; ---- the laying calls ---------------------------------------------------------------------------------

;; $q_reset(l) -> i32 (export): an empty torus of side l (Q5; referee `Charge::reset`).
;;   l: the side in half-cells, 6 to 32.
;; Result: 0, or 3.  Reads: REF.  Writes: every word, and all of $QX, $QXS, $QK and $QE, at any side.
;; Must not break: the whole of the arrays, since the side before was another; a refused one writes only
;; REF and LAST.
(func $q_reset (export "q_reset") (param $l i32) (result i32)
  (local $p i32)
  (if (call $q_out (local.get $l) (i32.const 6) (i32.const 32)) (then (return (call $q_end (i32.const 3)))))
  ;; the 256 bytes of the words; one pass is eight bytes; tested at the top
  (local.set $p (global.get $HEADQ))
  (block $words
    (loop $w
      (br_if $words (i32.ge_u (local.get $p) (i32.add (global.get $HEADQ) (i32.const 256))))
      (i64.store (local.get $p) (i64.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $w)))
  ;; the arrays, which stand end to end from the first field to $QEND; one pass is eight bytes; tested at the top
  (local.set $p (global.get $QX))
  (block $arrays
    (loop $z
      (br_if $arrays (i32.ge_u (local.get $p) (global.get $QEND)))
      (i64.store (local.get $p) (i64.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $z)))
  (i32.store offset=0 (global.get $HEADQ) (local.get $l))  ;; L
  (i32.store offset=4 (global.get $HEADQ) (i32.mul (local.get $l) (i32.mul (local.get $l) (local.get $l))))  ;; N
  (i32.const 0))

;; $q_lay(s, n3, site, c) -> i32 (export): lay field s: one component equal to 1 at one site (Q5; referee
;; `Charge::lay`).
;;   s: the field, 0 to 15.  n3: its charge in thirds, -3 to 3.  site: 0 to N - 1.
;;   c: the component, 0 to 3 for u_re, u_im, d_re, d_im.
;; Result: 0, 3 or 6.  Reads: the words.  Writes: field s, N3[s], ON[s], C, EMAX, RES, REF, LAST.
;; Must not break: the field was zeroed by the reset, so one store makes a pattern of norm 1.
(func $q_lay (export "q_lay") (param $s i32) (param $n3 i32) (param $site i32) (param $c i32) (result i32)
  (local $w i32)
  (if (i32.or (i32.or (call $q_unset) (call $q_out (local.get $s) (i32.const 0) (i32.const 15)))
        (i32.or (call $q_out (local.get $n3) (i32.const -3) (i32.const 3))
          (i32.or (call $q_site_out (local.get $site)) (call $q_out (local.get $c) (i32.const 0) (i32.const 3)))))
    (then (return (call $q_end (i32.const 3)))))
  (local.set $w (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2))))
  (if (call $q_late (i32.load offset=128 (local.get $w))) (then (return (call $q_end (i32.const 6)))))  ;; ON[s]
  (i32.store
    (i32.add (call $q_x_at (local.get $s))
      (i32.add (i32.shl (local.get $site) (i32.const 4)) (i32.shl (local.get $c) (i32.const 2))))
    (i32.const 1))
  (i32.store offset=64 (local.get $w) (local.get $n3))  ;; N3[s]
  (i32.store offset=128 (local.get $w) (i32.const 1))  ;; ON[s]
  (i32.store offset=16 (global.get $HEADQ) (i32.add (i32.load offset=16 (global.get $HEADQ))
    (select (i32.sub (i32.const 0) (local.get $n3)) (local.get $n3) (i32.lt_s (local.get $n3) (i32.const 0)))))  ;; C
  (call $q_laid))

;; $q_string(a, site, len, k) -> i32 (export): a string of field k on len links up axis a from a site (Q5;
;; referee `Charge::string`; Lean `dressed_pair`: it joins a charge k at the site to -k at its far end).
;;   a: the axis, 0 to 2.  site: 0 to N - 1.  len: 1 to L; L is a closed loop.  k: thirds, -24 to 24.
;; Result: 0, 3, 5 or 6.  Reads: the words.  Writes: $QE's axis a, EMAX, RES, REF, LAST.
;; Must not break: the string goes round the torus where it meets the edge; k is added with its sign.
(func $q_string (export "q_string") (param $a i32) (param $site i32) (param $len i32) (param $k i32) (result i32)
  (local $j i32) (local $e i32)
  (if (i32.or (i32.or (call $q_unset) (call $q_out (local.get $a) (i32.const 0) (i32.const 2)))
        (i32.or (call $q_site_out (local.get $site))
          (i32.or (call $q_out (local.get $len) (i32.const 1) (i32.load offset=0 (global.get $HEADQ)))
            (call $q_out (local.get $k) (i32.const -24) (i32.const 24)))))
    (then (return (call $q_end (i32.const 3)))))
  (if (call $q_late (i32.const 0)) (then (return (call $q_end (i32.const 6)))))
  ;; the largest size on a link now, and the string's own size
  (if (i64.gt_s (i64.add (i64.load offset=32 (global.get $HEADQ)) (i64.extend_i32_s
        (select (i32.sub (i32.const 0) (local.get $k)) (local.get $k) (i32.lt_s (local.get $k) (i32.const 0))))) (i64.const 127))
    (then (return (call $q_end (i32.const 5)))))
  ;; one pass is one link; the site steps up the axis; tested at the top
  (block $done
    (loop $links
      (br_if $done (i32.ge_u (local.get $j) (local.get $len)))
      (local.set $e (i32.add (call $q_e_at (local.get $a)) (i32.shl (local.get $site) (i32.const 3))))
      (i64.store (local.get $e) (i64.add (i64.load (local.get $e)) (i64.extend_i32_s (local.get $k))))
      (local.set $site (call $q_up (local.get $site) (local.get $a)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $links)))
  (call $q_laid))

;; $q_link(a, site, k) -> i32 (export): set the turn of one link (Q5; referee `Charge::link`).
;;   a: the axis, 0 to 2.  site: the link's lower site, 0 to N - 1.  k: quarter turns, 0 to 3.
;; Result: 0, 3 or 6.  Reads: the words.  Writes: one i32 of $QK, EMAX, RES, REF, LAST.
;; Must not break: the link leaves the site up axis a.
(func $q_link (export "q_link") (param $a i32) (param $site i32) (param $k i32) (result i32)
  (if (i32.or (i32.or (call $q_unset) (call $q_out (local.get $a) (i32.const 0) (i32.const 2)))
        (i32.or (call $q_site_out (local.get $site)) (call $q_out (local.get $k) (i32.const 0) (i32.const 3))))
    (then (return (call $q_end (i32.const 3)))))
  (if (call $q_late (i32.const 0)) (then (return (call $q_end (i32.const 6)))))
  (i32.store (i32.add (call $q_k_at (local.get $a)) (i32.shl (local.get $site) (i32.const 2))) (local.get $k))
  (call $q_laid))

;; $q_even(a, k) -> i32 (export): the same turn on every link of one axis (Q5; referee `Charge::even`).
;;   a: the axis, 0 to 2.  k: quarter turns, 0 to 3.
;; Result: 0, 3 or 6.  Reads: the words.  Writes: $QK's axis a, EMAX, RES, REF, LAST.
;; Must not break: the links that go round the torus are set with the rest.
(func $q_even (export "q_even") (param $a i32) (param $k i32) (result i32)
  (local $x i32)
  (if (i32.or (call $q_unset)
        (i32.or (call $q_out (local.get $a) (i32.const 0) (i32.const 2)) (call $q_out (local.get $k) (i32.const 0) (i32.const 3))))
    (then (return (call $q_end (i32.const 3)))))
  (if (call $q_late (i32.const 0)) (then (return (call $q_end (i32.const 6)))))
  ;; one pass is one site; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $x) (i32.load offset=4 (global.get $HEADQ))))  ;; N
      (i32.store (i32.add (call $q_k_at (local.get $a)) (i32.shl (local.get $x) (i32.const 2))) (local.get $k))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $next)))
  (call $q_laid))

;; $q_rand(seed) -> i32 (export): a turn drawn for every link (Q5; referee `Charge::rand`).
;;   seed: SplitMix64's.
;; Result: 0, 3 or 6.  Reads: the words.  Writes: $QK, EMAX, RES, REF, LAST.
;; Must not break: axis b's link at site x takes the low two bits of draw b x N + x.
(func $q_rand (export "q_rand") (param $seed i64) (result i32)
  (local $b i32) (local $x i32)
  (if (call $q_unset) (then (return (call $q_end (i32.const 3)))))
  (if (call $q_late (i32.const 0)) (then (return (call $q_end (i32.const 6)))))
  ;; one pass is one axis, 0 to 2; tested at the top
  (block $done
    (loop $axis
      (br_if $done (i32.ge_u (local.get $b) (i32.const 3)))
      (local.set $x (i32.const 0))
      ;; one pass is one site; tested at the top
      (block $full
        (loop $next
          (br_if $full (i32.ge_u (local.get $x) (i32.load offset=4 (global.get $HEADQ))))  ;; N
          (i32.store (i32.add (call $q_k_at (local.get $b)) (i32.shl (local.get $x) (i32.const 2)))
            (i32.wrap_i64 (i64.and (call $sm64_at (local.get $seed) (i64.extend_i32_u
              (i32.add (i32.mul (local.get $b) (i32.load offset=4 (global.get $HEADQ))) (local.get $x)))) (i64.const 3))))
          (local.set $x (i32.add (local.get $x) (i32.const 1)))
          (br $next)))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br $axis)))
  (call $q_laid))

;; $q_flux(a, b, phi) -> i32 (export): phi quarter turns through every cell of the plane of axes a and b,
;; added to the turns there are (Q5; referee `Charge::flux`).
;;   a, b: two axes, 0 to 2, not the same.  phi: quarter turns a cell, 1 to 3.
;; Result: 0, 3, 4 or 6.  Reads: the words, $QK.  Writes: $QK's axis b, EMAX, RES, REF, LAST.
;; Must not break: a cell is two half-cells by two, so the turn rises once every two sites along a, on
;; the links that leave an even site of b. The torus closes the flux only when its side is even and half
;; the side times phi is whole turns.
(func $q_flux (export "q_flux") (param $a i32) (param $b i32) (param $phi i32) (result i32)
  (local $x i32) (local $l i32) (local $p i32)
  (if (i32.or (i32.or (call $q_unset) (i32.eq (local.get $a) (local.get $b)))
        (i32.or (call $q_out (local.get $phi) (i32.const 1) (i32.const 3))
          (i32.or (call $q_out (local.get $a) (i32.const 0) (i32.const 2)) (call $q_out (local.get $b) (i32.const 0) (i32.const 2)))))
    (then (return (call $q_end (i32.const 3)))))
  (if (call $q_late (i32.const 0)) (then (return (call $q_end (i32.const 6)))))
  (local.set $l (i32.load offset=0 (global.get $HEADQ)))  ;; L
  (if (i32.or (i32.and (local.get $l) (i32.const 1))
        (i32.and (i32.mul (i32.shr_u (local.get $l) (i32.const 1)) (local.get $phi)) (i32.const 3)))
    (then (return (call $q_end (i32.const 4)))))
  ;; one pass is one site; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $x) (i32.load offset=4 (global.get $HEADQ))))  ;; N
      (if (i32.eqz (i32.and (call $q_co (local.get $x) (local.get $b)) (i32.const 1))) (then
        (local.set $p (i32.add (call $q_k_at (local.get $b)) (i32.shl (local.get $x) (i32.const 2))))
        (i32.store (local.get $p) (i32.and (i32.add (i32.load (local.get $p)) (i32.mul (local.get $phi)
          (i32.shr_u (call $q_co (local.get $x) (local.get $a)) (i32.const 1)))) (i32.const 3)))))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $next)))
  (call $q_laid))

;; $q_g(seed, x) -> i32: the site's own turn in a transformation (Q5, q_gauge; referee `Charge::gauge_at`).
;;   seed: SplitMix64's.  x: a site's index.
;; Result: quarter turns, 0 to 3.  Reads: nothing.  Writes: nothing.
;; Must not break: the low two bits of draw x.
(func $q_g (param $seed i64) (param $x i32) (result i32)
  (i32.wrap_i64 (i64.and (call $sm64_at (local.get $seed) (i64.extend_i32_u (local.get $x))) (i64.const 3))))

;; $q_turn(p, e): THE TURN of one complex number in place by e quarter turns (Q2 step 3, the four values).
;;   p: byte address of its real part, the imaginary part four bytes on.  e: 0 to 3.
;; Reads and writes: eight bytes at p.
;; Must not break: both old parts are held in locals before either is written. The sub-step's runs hold
;; the same turn written out, since they are the hot loops.
(func $q_turn (param $p i32) (param $e i32)
  (local $re i32) (local $im i32) (local $t i32)
  (local.set $re (i32.load offset=0 (local.get $p)))
  (local.set $im (i32.load offset=4 (local.get $p)))
  ;; an odd count is one quarter turn; two more turn both signs
  (if (i32.and (local.get $e) (i32.const 1)) (then
    (local.set $t (local.get $re))
    (local.set $re (i32.sub (i32.const 0) (local.get $im)))
    (local.set $im (local.get $t))))
  (if (i32.and (local.get $e) (i32.const 2)) (then
    (local.set $re (i32.sub (i32.const 0) (local.get $re)))
    (local.set $im (i32.sub (i32.const 0) (local.get $im)))))
  (i32.store offset=0 (local.get $p) (local.get $re))
  (i32.store offset=4 (local.get $p) (local.get $im)))

;; $q_gauge(seed) -> i32 (export): transform the links and the fields together by a turn g drawn at every
;; site (Q5; referee `Charge::gauge`; Lean `linkHop_gauge`, `gaugeLinks`, `gaugeField`).
;;   seed: SplitMix64's.
;; Result: 0, 3 or 6.  Reads: the words, $QK, the laid fields.  Writes: $QK, the laid fields, EMAX, RES,
;; REF, LAST. The links' field is not touched.
;; Must not break: a link takes g at its upper site less g at its lower one, and a field g times its
;; charge; one without the other is another physical state.
(func $q_gauge (export "q_gauge") (param $seed i64) (result i32)
  (local $b i32) (local $x i32) (local $p i32) (local $e i32)
  (if (call $q_unset) (then (return (call $q_end (i32.const 3)))))
  (if (call $q_late (i32.const 0)) (then (return (call $q_end (i32.const 6)))))
  ;; the links. One pass is one axis, 0 to 2; tested at the top
  (block $linked
    (loop $axis
      (br_if $linked (i32.ge_u (local.get $b) (i32.const 3)))
      (local.set $x (i32.const 0))
      ;; one pass is one site; tested at the top
      (block $full
        (loop $next
          (br_if $full (i32.ge_u (local.get $x) (i32.load offset=4 (global.get $HEADQ))))  ;; N
          (local.set $p (i32.add (call $q_k_at (local.get $b)) (i32.shl (local.get $x) (i32.const 2))))
          (i32.store (local.get $p) (i32.and (i32.add (i32.load (local.get $p))
            (i32.sub (call $q_g (local.get $seed) (call $q_up (local.get $x) (local.get $b))) (call $q_g (local.get $seed) (local.get $x)))) (i32.const 3)))
          (local.set $x (i32.add (local.get $x) (i32.const 1)))
          (br $next)))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br $axis)))
  ;; the fields. One pass is one field, 0 to 15; tested at the top
  (local.set $b (i32.const 0))
  (block $turned
    (loop $fields
      (br_if $turned (i32.ge_u (local.get $b) (i32.const 16)))
      (if (i32.load offset=128 (i32.add (global.get $HEADQ) (i32.shl (local.get $b) (i32.const 2)))) (then  ;; ON[b]
        (local.set $x (i32.const 0))
        ;; one pass is one site; tested at the top
        (block $whole
          (loop $sites
            (br_if $whole (i32.ge_u (local.get $x) (i32.load offset=4 (global.get $HEADQ))))  ;; N
            (local.set $e (i32.and (i32.mul (call $q_g (local.get $seed) (local.get $x))
              (i32.load offset=64 (i32.add (global.get $HEADQ) (i32.shl (local.get $b) (i32.const 2))))) (i32.const 3)))  ;; N3[b]
            (local.set $p (i32.add (call $q_x_at (local.get $b)) (i32.shl (local.get $x) (i32.const 4))))
            (call $q_turn (local.get $p) (local.get $e))
            (call $q_turn (i32.add (local.get $p) (i32.const 8)) (local.get $e))
            (local.set $x (i32.add (local.get $x) (i32.const 1)))
            (br $sites)))))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br $fields)))
  (call $q_laid))

;; ---- the stepping calls -------------------------------------------------------------------------------

;; $q_sub(a, n) -> i32 (export): one sub-step (Q5; referee `Charge::sub`).
;;   a: the axis, 0 to 2.  n: the hop, 1 or 2 half-cells.
;; Result: 0, 3, 1, 2 or 5.  Reads and writes: as $q_step; REF, LAST.
;; Must not break: it halves on axes 0 and 1 and not on axis 2.
(func $q_sub (export "q_sub") (param $a i32) (param $n i32) (result i32)
  (local $code i32)
  (if (i32.or (call $q_unset) (i32.or (call $q_out (local.get $a) (i32.const 0) (i32.const 2)) (call $q_out (local.get $n) (i32.const 1) (i32.const 2))))
    (then (return (call $q_end (i32.const 3)))))
  (local.set $code (call $q_look (i32.lt_u (local.get $a) (i32.const 2)) (i32.const 1)))
  (if (i32.eqz (local.get $code)) (then (call $q_step (local.get $a) (local.get $n))))
  (call $q_end (local.get $code)))

;; $q_frame(r) -> i32 (export): one frame of the beat (Q5; referee `Charge::frame`; Lean `frame`).
;;   r: the frame, 0 to 2.
;; Result: 0, 3, 1, 2 or 5.  Reads and writes: as $q_step; REF, LAST.
;; Must not break: frame 0 halves four times and the other two three times; no axis is taken more than twice.
(func $q_frame (export "q_frame") (param $r i32) (result i32)
  (local $code i32)
  (if (i32.or (call $q_unset) (call $q_out (local.get $r) (i32.const 0) (i32.const 2)))
    (then (return (call $q_end (i32.const 3)))))
  (local.set $code (call $q_look (i32.add (i32.const 3) (i32.eqz (local.get $r))) (i32.const 2)))
  (if (i32.eqz (local.get $code)) (then (call $q_five (local.get $r))))
  (call $q_end (local.get $code)))

;; $q_beat() -> i32 (export): the beat, frames 0, 1 and 2 (Q5; referee `Charge::beat`).
;; Result: 0, 3, 1, 2 or 5.  Reads and writes: as $q_step; REF, LAST.
;; Must not break: ten halvings and five sub-steps along each axis, looked at before the first is taken.
(func $q_beat (export "q_beat") (result i32)
  (local $code i32)
  (if (call $q_unset) (then (return (call $q_end (i32.const 3)))))
  (local.set $code (call $q_look (i32.const 10) (i32.const 5)))
  (if (i32.eqz (local.get $code)) (then
    (call $q_five (i32.const 0))
    (call $q_five (i32.const 1))
    (call $q_five (i32.const 2))))
  (call $q_end (local.get $code)))

;; ---- the reads ----------------------------------------------------------------------------------------

;; $q_gauss() -> i32 (export): form the count of open sites and return it (Q5; referee `Charge::gauss`).
;; Result: RES.  Reads: as $q_form_res.  Writes: RES.
;; Must not break: it is the one read that writes, and RES is the one word it writes.
(func $q_gauss (export "q_gauss") (result i32)
  (call $q_form_res)
  (i32.load offset=12 (global.get $HEADQ)))  ;; RES

;; $q_laid_field(s) -> i32: is s a field that is laid (Q5, the reads of one field; referee
;; `Charge::laid_field`).
;;   s: any i32.
;; Result: 1 or 0.  Reads: ON[s].  Writes: nothing.
;; Must not break: ON is read only for s in 0 to 15.
(func $q_laid_field (param $s i32) (result i32)
  (if (call $q_out (local.get $s) (i32.const 0) (i32.const 15)) (then (return (i32.const 0))))
  (i32.load offset=128 (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2)))))  ;; ON[s]

;; $q_norm(s) -> i64 (export): the sum of the squares of field s, 4^W for a walk that keeps its density
;; (Q5; referee `Charge::norm`).
;;   s: the field; 0 comes back for one that is not laid or not there.
;; Result: a whole number.  Reads: N, field s.  Writes: nothing.
;; Sum order: the i32 values in memory order, from 0, each widened before it is squared.
(func $q_norm (export "q_norm") (param $s i32) (result i64)
  (local $p i32) (local $end i32) (local $v i64) (local $t i64)
  (if (i32.eqz (call $q_laid_field (local.get $s))) (then (return (i64.const 0))))
  (local.set $p (call $q_x_at (local.get $s)))
  (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=4 (global.get $HEADQ)) (i32.const 4))))  ;; N
  ;; one pass is one value; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $v (i64.load32_s (local.get $p)))
      (local.set $t (i64.add (local.get $t) (i64.mul (local.get $v) (local.get $v))))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $next)))
  (local.get $t))

;; $q_w() -> i32 (export): the halving sub-steps taken (Q5). A stored number is the amplitude times 2^W.
;; Result: W.  Reads: W.  Writes: nothing.
(func $q_w (export "q_w") (result i32) (i32.load offset=8 (global.get $HEADQ)))  ;; W

;; $q_emax() -> i64 (export): the largest size of a link's field, as last formed (Q5).
;; Result: EMAX.  Reads: EMAX.  Writes: nothing.
(func $q_emax (export "q_emax") (result i64) (i64.load offset=32 (global.get $HEADQ)))  ;; EMAX

;; $q_ref() -> i32 (export): the calls refused since the last reset that was done (Q5).
;; Result: REF.  Reads: REF.  Writes: nothing.
(func $q_ref (export "q_ref") (result i32) (i32.load offset=24 (global.get $HEADQ)))  ;; REF

;; $q_last() -> i32 (export): the last call's code (Q5).
;; Result: LAST.  Reads: LAST.  Writes: nothing.
(func $q_last (export "q_last") (result i32) (i32.load offset=28 (global.get $HEADQ)))  ;; LAST

;; $q_fnv(h, p, n) -> i64: FNV-1a 64 carried on over n bytes (Q5, the digests; as S1's x3_digest).
;;   h: the digest so far.  p: the first byte's address.  n: how many bytes.
;; Result: the digest.  Reads: n bytes from p.  Writes: nothing.
;; Must not break: byte by byte in address order, the exclusive or before the product.
(func $q_fnv (param $h i64) (param $p i32) (param $n i32) (result i64)
  (local $end i32)
  (local.set $end (i32.add (local.get $p) (local.get $n)))
  ;; one pass is one byte; tested at the top
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $next)))
  (local.get $h))

;; $q_dig_x(s) -> i64 (export): the digest of field s, 16 N bytes (Q5; referee `Charge::dig_x`).
;;   s: the field; 0 comes back for one that is not laid or not there.
;; Result: FNV-1a 64.  Reads: N, field s.  Writes: nothing.
;; Must not break: the sites of this side only.
(func $q_dig_x (export "q_dig_x") (param $s i32) (result i64)
  (if (i32.eqz (call $q_laid_field (local.get $s))) (then (return (i64.const 0))))
  (call $q_fnv (global.get $Q_FNV0) (call $q_x_at (local.get $s))
    (i32.shl (i32.load offset=4 (global.get $HEADQ)) (i32.const 4))))  ;; N

;; $q_dig_k() -> i64 (export): the digest of the links' turns, 4 N bytes of axes 0, 1 and 2 in turn (Q5;
;; referee `Charge::dig_k`).
;; Result: FNV-1a 64.  Reads: N, $QK.  Writes: nothing.
;; Must not break: the bytes between two axes at a side under 32 are left out.
(func $q_dig_k (export "q_dig_k") (result i64)
  (local $n i32)
  (local.set $n (i32.shl (i32.load offset=4 (global.get $HEADQ)) (i32.const 2)))  ;; N
  (call $q_fnv (call $q_fnv (call $q_fnv (global.get $Q_FNV0)
    (call $q_k_at (i32.const 0)) (local.get $n))
    (call $q_k_at (i32.const 1)) (local.get $n))
    (call $q_k_at (i32.const 2)) (local.get $n)))

;; $q_dig_e() -> i64 (export): the digest of the links' field, 8 N bytes of axes 0, 1 and 2 in turn (Q5;
;; referee `Charge::dig_e`).
;; Result: FNV-1a 64.  Reads: N, $QE.  Writes: nothing.
;; Must not break: the bytes between two axes at a side under 32 are left out.
(func $q_dig_e (export "q_dig_e") (result i64)
  (local $n i32)
  (local.set $n (i32.shl (i32.load offset=4 (global.get $HEADQ)) (i32.const 3)))  ;; N
  (call $q_fnv (call $q_fnv (call $q_fnv (global.get $Q_FNV0)
    (call $q_e_at (i32.const 0)) (local.get $n))
    (call $q_e_at (i32.const 1)) (local.get $n))
    (call $q_e_at (i32.const 2)) (local.get $n)))
