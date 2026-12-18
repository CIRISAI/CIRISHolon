;; =====================================================================================================
;; 90_links2.wat -- tier S2, the links chain, its closure and marks.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A short chain of four sites joined by three links. Each site can hold things of two colours; each
;;   link carries what the two sites beside it need to agree. The whole chain has 36 possible
;;   arrangements, and the state is one arrow for each arrangement. A table, worked out ahead by the
;;   referee, moves all 36 arrows forward one step of time. When the view pulls back, the chain is
;;   handed up as one holon only if its colours balance (a colour singlet); a chain with an open
;;   colour is refused and stays as it is, sites and links drawn.
;;
;; WHY IT EXISTS.
;;   It puts a gauge theory on the kernel and makes the frame refuse an open colour charge (SPEC_S2;
;;   engine/SCAFFOLD.md section 12): LINKS-1's SU(2) chain, four sites and two colours, stepped by the
;;   exact propagator of the banked operator. A singlet is handed up with its energy on the ledger and
;;   comes back to the same bits; a state of four open charges (Casimir 2) is refused every time it is
;;   asked (S2_RESULTS.md: 8 refusals, no ledger row). The gates that read it: gate2.mjs G1 bits, G2
;;   conservation, G4 fine meets coarse, G5 acuity, G6 closure, G7 one holon (G3 reads the tables of
;;   91_table2). TRIPLET-C1 is staked on this carrier (S2_RESULTS.md, branch (a)).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 7, "why forces exist" (engine/crates/holon-draw-ladder/src/story.rs, scene 7, not built):
;;   "For neighbouring cells to agree, something must carry the setting between them. That something
;;   is called a handover." The links here are that handover on a chain of four sites; no ladder scene
;;   draws this fragment. Straight line step 3 (a set whose colours balance keeps a whole charge, and
;;   an open colour is never seen alone), here on two colours: only a singlet is handed up.
;;
;; LEAN.
;;   none found (no theorem of lean/CIRISHolon names the chain, its Casimir or its singlet).
;;
;; SPEC.    engine/kernel/SPEC_S2.md sections 1 (the chain, step, expectation, norm), 2 (closed or
;;          refused), 3 (memory), 4 (this fragment's exports and marks).
;; REFEREE. engine/crates/holon-kernel-ref/src/links2.rs, `Kernel2::init`, `set_view`, `frame`,
;;          `step`, `coarsen`, `refine`, `post`, `norm`, `energy`, `casimir`, `site`, `flux`,
;;          `state_digest`, `marks_digest`, `write_marks`; `Op::expect`; tables from `tables()`
;;          (holon_unify::links, `Chain::su(2, 4, 1.0, 0.5)`). Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; layout SPEC_S2 3).
;;   $STATE2 0x1E00000, 36 amplitudes x 16 bytes = 576 bytes: amplitude s has re @16 s, im @16 s + 8,
;;           f64; s indexes the basis as the rows of `Chain::dense`.
;;   $SCR2   0x1E00400, same layout: the target of a step.
;;   $BANK2  0x1E00800, same layout: the state held while the holon is coarse.
;;   $MARKS2 0x1E00C00, 8 x 52 bytes: four sites, three links, the holon (SPEC.md 7).
;;   Read only, data of the generated fragment 91_table2.wat:
;;   $INIT2  0x1E01000, 3 x 576 bytes: the three starting states (0 the strong-coupling vacuum, 1 the
;;           string, 2 the open state).
;;   $OPS2   0x1E02000, 9 slots x 4096 bytes: slot k holds n_pairs i32 @0, the diagonal d[0..36] f64
;;           @8, then n_pairs records at @296, each i i32 @0, j i32 @4, h f64 @8 (16 bytes, i < j,
;;           sorted by (i, j)). Slots: 0 W, 1 the Casimir C_tot, 2 to 5 the site numbers N_0 to N_3,
;;           6 to 8 the link fluxes L_0.L_0, L_1.L_1, L_2.L_2.
;;   $PROP2  0x1E10000, 36 x 36 complex = 20736 bytes: U = exp(-i W dt), dt = 1/8, row-major, re
;;           then im.
;;   Header (base 0): t2 i64 @192, state2 i32 @200 (0 fine, 1 coarse), refusals2 i32 @204, bank_t2
;;   i64 @208, cpp2 f64 @216, mark_count2 i32 @224, init_kind2 i32 @228, bank_e2 f64 @232; S0's
;;   ledger_count i32 @60. Shared with S0: $LEDGER (0x10000), 256 rows x 32 bytes.
;;
;; CALLS.     nothing outside this fragment. Reads globals $STATE2 $SCR2 $BANK2 $MARKS2 $INIT2 $OPS2
;;            $PROP2 $LEDGER (00_memory); the tables of 91_table2.
;; CALLED BY. nothing; the host calls the exports.
;; EXPORTS.   g_init, g_set_view, g_t, g_state, g_refusals, g_norm, g_energy, g_casimir, g_site,
;;            g_flux, g_frame, g_state_digest, g_marks_digest. Nine of them have no $name.
;; CERTIFIED. engine/kernel/S2_RESULTS.md; pins2.json, pins2.sha256; gate2.mjs, plants2.mjs; scripts
;;            straight2(k), zoom2, refuse2 (SPEC_S2 6).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. The tier does not know the operator: it reads the tables.
;; A step is SCR2[s] = sum over j = 0..35 of U[s][j] psi[j], for s = 0..35, each sum left to right
;; from (0.0, 0.0), each product re = (u_re psi_re) - (u_im psi_im), im = (u_re psi_im) +
;; (u_im psi_re), added as acc = acc + product; then SCR2 is copied to STATE2. An expectation adds
;; the diagonal terms s = 0..35 first, then the pair records in their stored order. Closure reads
;; the Casimir (slot 1), never the energy. The holon's mark is written last and alone.
;;
;; CONSTANTS.
;;   36: basis states (two fermions of each colour on four sites: 6 x 6). 576 = 36 x 16 bytes, one
;;       state and one row of PROP2. shift 4: 16 bytes a complex amplitude.
;;   shift 12: 4096 bytes an OPS2 slot. 296 = 8 + 36 x 8: the first pair record, after n_pairs and
;;       the diagonal. 16: bytes a pair record.
;;   2.0: an off-diagonal pair counted twice, (i, j) and (j, i), in the real symmetric operator.
;;   1e-9: LINKS-1's closure bar on the Casimir, written as a decimal; the double nearest it, bits
;;       0x3E112E0BE826D695.
;;   2 and 6: the first OPS2 slot of the site numbers and of the link fluxes.
;;   1.5, 1.0: a site n is drawn at n - 1.5 (-1.5 .. 1.5), a link n at n - 1.0 (-1 .. 1), between
;;       its two sites.
;;   0.25, 0.125: a site's radius is 0.25 times its number; a link's width is 0.125 times its flux.
;;   2.0, 2.0, 2.0: the holon's size. kind 7 (Sphere) a site and the holon, kind 8 (Rod) a link.
;;   256 rows, shift 5: the ledger's size and its 32-byte row (SPEC.md 6). 52: bytes a mark record.
;;   0xcbf29ce484222325, 0x100000001b3: FNV-1a 64's offset basis and prime (SPEC.md 7).
;; =====================================================================================================
;; Header: t2 i64 @192, state2 i32 @200, refusals2 i32 @204, bank_t2 i64 @208, cpp2 f64 @216,
;; mark_count2 i32 @224, init_kind2 i32 @228, bank_e2 f64 @232.

;; $g_copy(dst, src): copy one state, 576 bytes (72 eight-byte slots), from src to dst (SPEC_S2 1,
;; 2 and 4). Copies bits; no arithmetic. A copy here is a memory copy.
;;   dst, src: STATE2, SCR2, BANK2 or an INIT2 slot; they never overlap.
;; Reads [src, src + 576).  Writes [dst, dst + 576). $i starts at 0 (locals start at zero).
;; copy 576 bytes (72 i64 words)
(func $g_copy (param $dst i32) (param $src i32)
  (local $i i32)
  ;; one pass copies one eight-byte slot; tested at the top
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.const 576)))
      (i64.store (i32.add (local.get $dst) (local.get $i))
        (i64.load (i32.add (local.get $src) (local.get $i))))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br $l))))

;; $g_zero(dst): zero one state, 576 bytes, by eight-byte slots (SPEC_S2 2 and 4).
;; Writes [dst, dst + 576). $i starts at 0 (locals start at zero).
(func $g_zero (param $dst i32)
  (local $i i32)
  ;; one pass zeroes one eight-byte slot; tested at the top
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.const 576)))
      (i64.store (i32.add (local.get $dst) (local.get $i)) (i64.const 0))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br $l))))

;; $g_step: one step of the chain's time, psi <- U psi with U = exp(-i W / 8) from PROP2, then
;; t2 <- t2 + 1 (SPEC_S2 1, "Step"; referee `Kernel2::step`). Not the walk: the chain's Hamiltonian
;; time, eight steps to one unit (U^8 = exp(-i W), gate G3).
;; Reads STATE2, PROP2.  Writes SCR2, then STATE2; header t2 @192.
;; Must not break: each row's sum runs j = 0..35 upward from (0.0, 0.0) (plant row_sum_reversed,
;; gate G1); each complex product is two multiplies then one subtract (re) or add (im), left operand
;; first, and is added to the accumulator, accumulator on the left; STATE2 is read only until every
;; row is in SCR2.
(func $g_step
  (local $s i32) (local $j i32) (local $u i32) (local $p i32)
  (local $ur f64) (local $ui f64) (local $pr f64) (local $pi f64)
  (local $ar f64) (local $ai f64)
  (local.set $s (i32.const 0))
  ;; one pass of the outer loop is one row s = 0..35; tested at the top
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $s) (i32.const 36)))
      (local.set $ar (f64.const 0.0))
      (local.set $ai (f64.const 0.0))
      ;; u: row s of PROP2, at 576 s; p: psi[0]
      (local.set $u (i32.add (global.get $PROP2) (i32.mul (local.get $s) (i32.const 576))))
      (local.set $p (global.get $STATE2))
      (local.set $j (i32.const 0))
      ;; one pass of the inner loop adds U[s][j] psi[j], j = 0..35; tested at the top
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_u (local.get $j) (i32.const 36)))
          (local.set $ur (f64.load (local.get $u)))
          (local.set $ui (f64.load offset=8 (local.get $u)))
          (local.set $pr (f64.load (local.get $p)))
          (local.set $pi (f64.load offset=8 (local.get $p)))
          ;; acc_re <- acc_re + ((u_re psi_re) - (u_im psi_im))
          (local.set $ar
            (f64.add (local.get $ar)
              (f64.sub (f64.mul (local.get $ur) (local.get $pr))
                       (f64.mul (local.get $ui) (local.get $pi)))))
          ;; acc_im <- acc_im + ((u_re psi_im) + (u_im psi_re))
          (local.set $ai
            (f64.add (local.get $ai)
              (f64.add (f64.mul (local.get $ur) (local.get $pi))
                       (f64.mul (local.get $ui) (local.get $pr)))))
          (local.set $u (i32.add (local.get $u) (i32.const 16)))
          (local.set $p (i32.add (local.get $p) (i32.const 16)))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jl)))
      ;; SCR2[s] = (acc_re, acc_im)
      (f64.store (i32.add (global.get $SCR2) (i32.shl (local.get $s) (i32.const 4)))
        (local.get $ar))
      (f64.store offset=8 (i32.add (global.get $SCR2) (i32.shl (local.get $s) (i32.const 4)))
        (local.get $ai))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $sl)))
  ;; every row is in SCR2: copy it to STATE2; t2 <- t2 + 1
  (call $g_copy (global.get $STATE2) (global.get $SCR2))
  (i64.store offset=192 (i32.const 0)
    (i64.add (i64.load offset=192 (i32.const 0)) (i64.const 1))))   ;; t2

;; $g_expect(slot) -> f64: the expectation of one observable in the state, <psi| O |psi>, for OPS2
;; slot `slot` (SPEC_S2 1, "Expectation"; referee `Op::expect`).
;;   slot: 0 W (the energy), 1 the Casimir C_tot, 2..5 the site numbers N_0..N_3, 6..8 the link
;;      fluxes L_0.L_0..L_2.L_2.
;; Result: acc. Sum order, from 0.0: first s = 0..35, acc + d[s] ((re_s re_s) + (im_s im_s)); then
;; the pair records in stored order, acc + (2.0 h) ((re_i re_j) + (im_i im_j)).
;; Reads STATE2, OPS2 slot.  Writes nothing.
;; Must not break: the factor (2.0 h) is formed first, then multiplied by the bracket (plant
;; pair_no_factor_2, gate G1); the diagonal before the pairs.
;; <psi| O |psi> for OPS2 slot
(func $g_expect (param $slot i32) (result f64)
  (local $base i32) (local $s i32) (local $acc f64) (local $re f64) (local $im f64)
  (local $n i32) (local $r i32) (local $pi i32) (local $pj i32)
  ;; base = OPS2 + 4096 slot
  (local.set $base (i32.add (global.get $OPS2) (i32.shl (local.get $slot) (i32.const 12))))
  (local.set $acc (f64.const 0.0))
  (local.set $s (i32.const 0))
  ;; the diagonal: one pass per state s = 0..35; tested at the top
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $s) (i32.const 36)))
      (local.set $re (f64.load (i32.add (global.get $STATE2) (i32.shl (local.get $s) (i32.const 4)))))
      (local.set $im
        (f64.load offset=8 (i32.add (global.get $STATE2) (i32.shl (local.get $s) (i32.const 4)))))
      ;; acc <- acc + d[s] ((re re) + (im im)); d[s] at base + 8 + 8 s
      (local.set $acc
        (f64.add (local.get $acc)
          (f64.mul
            (f64.load offset=8 (i32.add (local.get $base) (i32.shl (local.get $s) (i32.const 3))))
            (f64.add (f64.mul (local.get $re) (local.get $re))
                     (f64.mul (local.get $im) (local.get $im))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $sl)))
  ;; the pairs: n = n_pairs records from base + 296, counted down; tested at the top
  (local.set $n (i32.load (local.get $base)))
  (local.set $r (i32.add (local.get $base) (i32.const 296)))
  (block $pd
    (loop $pl
      (br_if $pd (i32.eqz (local.get $n)))
      ;; pi, pj: the addresses of amplitudes i and j in STATE2
      (local.set $pi
        (i32.add (global.get $STATE2) (i32.shl (i32.load (local.get $r)) (i32.const 4))))
      (local.set $pj
        (i32.add (global.get $STATE2) (i32.shl (i32.load offset=4 (local.get $r)) (i32.const 4))))
      ;; acc <- acc + (2.0 h) ((re_i re_j) + (im_i im_j)), the real part of conj(psi_i) psi_j
      (local.set $acc
        (f64.add (local.get $acc)
          (f64.mul
            (f64.mul (f64.const 2.0) (f64.load offset=8 (local.get $r)))
            (f64.add
              (f64.mul (f64.load (local.get $pi)) (f64.load (local.get $pj)))
              (f64.mul (f64.load offset=8 (local.get $pi)) (f64.load offset=8 (local.get $pj)))))))
      (local.set $r (i32.add (local.get $r) (i32.const 16)))
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br $pl)))
  (local.get $acc))

;; $g_norm_fine -> f64: the total of the state, sum over s = 0..35 of (re_s re_s) + (im_s im_s),
;; left to right from 0.0 (SPEC_S2 1, "Norm"; referee `Kernel2::norm_fine`). One to rounding (G2).
;; Reads STATE2. $s starts at 0 (locals start at zero).
(func $g_norm_fine (result f64)
  (local $s i32) (local $acc f64) (local $p i32)
  (local.set $acc (f64.const 0.0))
  (local.set $p (global.get $STATE2))
  ;; one pass adds one amplitude's square; tested at the top
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $s) (i32.const 36)))
      (local.set $acc
        (f64.add (local.get $acc)
          (f64.add (f64.mul (f64.load (local.get $p)) (f64.load (local.get $p)))
                   (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l)))
  (local.get $acc))

;; $g_post(dir, q): one ledger row (t = t2, tier = 2, dir, quantity q, price = cpp2), as S0's ledger
;; post (SPEC.md 6) with tier 2 (SPEC_S2 2; referee `Kernel2::post`). Stops at 256 rows.
;;   dir: 1 coarsen, 2 refine. q: the energy, in the chain's units.
;; Reads header ledger_count @60, t2 @192, cpp2 @216.  Writes LEDGER row ledger_count, then
;; ledger_count + 1, stored last.
;; ledger row (t = t2, tier = 2, dir, quantity, price = cpp2); stops at 256 rows
(func $g_post (param $dir i32) (param $q f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))   ;; ledger_count
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  ;; row = LEDGER + 32 c
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load offset=192 (i32.const 0)))   ;; row t = t2
  (i32.store offset=8 (local.get $row) (i32.const 2))                         ;; row tier = 2
  (i32.store offset=12 (local.get $row) (local.get $dir))                     ;; row dir
  (f64.store offset=16 (local.get $row) (local.get $q))                       ;; row quantity
  (f64.store offset=24 (local.get $row) (f64.load offset=216 (i32.const 0)))  ;; row price = cpp2
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1)))) ;; ledger_count

;; $g_coarsen -> i32: hand the chain up as one holon if it is CLOSED, else refuse (SPEC_S2 2; referee
;; `Kernel2::coarsen`). CLOSED iff |Casimir| <= 1e-9 (the colour Casimir of the whole chain is zero:
;; a singlet; LINKS-1's bar).
;;   Closed: e <- the energy; copy STATE2 to BANK2; zero STATE2; bank_t2 <- t2; bank_e2 <- e;
;;   state2 <- 1; ledger row (dir 1, e); return 1.
;;   Not closed: refusals2 <- refusals2 + 1; nothing else changes; return 0.
;; Reads STATE2, OPS2 slots 1 and 0, header t2.  Writes BANK2, STATE2, header refusals2 @204,
;; bank_t2 @208, bank_e2 @232, state2 @200, a ledger row.
;; Must not break: the test reads the Casimir, slot 1 (plants closure_removed, closure_reads_energy);
;; a refusal leaves state2 at 0 (plant refusal_goes_coarse, gate G6); the energy is banked (plant
;; energy_not_banked, gate G4).
(func $g_coarsen (result i32)
  (local $e f64)
  ;; the closure test: not a singlet, so count the refusal and stay fine
  (if (i32.eqz (f64.le (f64.abs (call $g_expect (i32.const 1))) (f64.const 1e-9)))
    (then
      (i32.store offset=204 (i32.const 0) (i32.add (i32.load offset=204 (i32.const 0)) (i32.const 1)))
      (return (i32.const 0))))
  (local.set $e (call $g_expect (i32.const 0)))
  (call $g_copy (global.get $BANK2) (global.get $STATE2))
  (call $g_zero (global.get $STATE2))
  (i64.store offset=208 (i32.const 0) (i64.load offset=192 (i32.const 0)))   ;; bank_t2 = t2
  (f64.store offset=232 (i32.const 0) (local.get $e))                        ;; bank_e2 = e
  (i32.store offset=200 (i32.const 0) (i32.const 1))                         ;; state2 = 1 (coarse)
  (call $g_post (i32.const 1) (local.get $e))
  (i32.const 1))

;; $g_refine: take the holon back down (SPEC_S2 2; referee `Kernel2::refine`). target <- t2; copy
;; BANK2 to STATE2; t2 <- bank_t2; $g_step until t2 = target; state2 <- 0; ledger row (dir 2, the
;; energy after the replay).
;; Reads BANK2, header t2, bank_t2.  Writes STATE2, SCR2, header t2, state2, a ledger row.
;; Must not break: the bank is restored before the replay (plant bank_not_restored, gate G5).
(func $g_refine
  (local $target i64)
  (local.set $target (i64.load offset=192 (i32.const 0)))   ;; target = t2
  (call $g_copy (global.get $STATE2) (global.get $BANK2))
  (i64.store offset=192 (i32.const 0) (i64.load offset=208 (i32.const 0)))   ;; t2 = bank_t2
  ;; one pass replays one step; tested at the top
  (block $done
    (loop $again
      (br_if $done (i64.ge_u (i64.load offset=192 (i32.const 0)) (local.get $target)))
      (call $g_step)
      (br $again)))
  (i32.store offset=200 (i32.const 0) (i32.const 0))   ;; state2 = 0 (fine)
  (call $g_post (i32.const 2) (call $g_expect (i32.const 0))))

;; g_init(kind) (export, no $name): start the chain from starting state `kind` (SPEC_S2 4; referee
;; `Kernel2::init`). Copy INIT2 slot kind to STATE2; zero BANK2; t2, state2, refusals2, bank_t2 <- 0;
;; cpp2 <- 1.0; mark_count2 <- 0; init_kind2 <- kind; bank_e2 <- 0.0; ledger_count <- 0.
;;   kind: 0 the strong-coupling vacuum, 1 the string, 2 the open state.
;; Reads INIT2.  Writes STATE2, BANK2, the header fields above.
(func (export "g_init") (param $kind i32)
  ;; STATE2 <- INIT2 + 576 kind
  (call $g_copy (global.get $STATE2)
    (i32.add (global.get $INIT2) (i32.mul (local.get $kind) (i32.const 576))))
  (call $g_zero (global.get $BANK2))
  (i64.store offset=192 (i32.const 0) (i64.const 0))     ;; t2
  (i32.store offset=200 (i32.const 0) (i32.const 0))     ;; state2
  (i32.store offset=204 (i32.const 0) (i32.const 0))     ;; refusals2
  (i64.store offset=208 (i32.const 0) (i64.const 0))     ;; bank_t2
  (f64.store offset=216 (i32.const 0) (f64.const 1.0))   ;; cpp2
  (i32.store offset=224 (i32.const 0) (i32.const 0))     ;; mark_count2
  (i32.store offset=228 (i32.const 0) (local.get $kind)) ;; init_kind2
  (f64.store offset=232 (i32.const 0) (f64.const 0.0))   ;; bank_e2
  (i32.store offset=60 (i32.const 0) (i32.const 0)))     ;; ledger_count (S0's field, shared)

;; g_set_view(cpp) (export, no $name): the screen's view; 1.0 or less wants fine (SPEC_S2 4; referee
;; `Kernel2::set_view`). Writes header cpp2 @216. The switch waits for the next g_frame.
(func (export "g_set_view") (param $cpp f64)
  (f64.store offset=216 (i32.const 0) (local.get $cpp)))   ;; cpp2

;; g_t -> i64 (export, no $name): t2, the steps taken (SPEC_S2 4). Reads header @192.
(func (export "g_t") (result i64)
  (i64.load offset=192 (i32.const 0)))

;; g_state -> i32 (export, no $name): state2, 0 fine, 1 coarse (SPEC_S2 4). Reads header @200.
(func (export "g_state") (result i32)
  (i32.load offset=200 (i32.const 0)))

;; g_refusals -> i32 (export, no $name): refusals2, the closures refused (SPEC_S2 4). Reads @204.
(func (export "g_refusals") (result i32)
  (i32.load offset=204 (i32.const 0)))

;; g_norm -> f64 (export, no $name): fine $g_norm_fine; coarse 1.0 (SPEC_S2 2 and 4; referee
;; `Kernel2::norm`). Reads header state2 @200; STATE2 when fine.
(func (export "g_norm") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_norm_fine))
    (else (f64.const 1.0))))

;; $g_energy -> f64 (export g_energy): fine the expectation of W (slot 0); coarse bank_e2, the energy
;; banked at the closure (SPEC_S2 2 and 4; referee `Kernel2::energy`). Reads state2 @200, bank_e2 @232.
(func $g_energy (export "g_energy") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_expect (i32.const 0)))
    (else (f64.load offset=232 (i32.const 0)))))

;; $g_casimir -> f64 (export g_casimir): fine the expectation of the Casimir (slot 1); coarse 0.0,
;; since only a singlet is ever coarse (SPEC_S2 2 and 4; referee `Kernel2::casimir`).
(func $g_casimir (export "g_casimir") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_expect (i32.const 1)))
    (else (f64.const 0.0))))

;; $g_site(n) -> f64 (export g_site): fine the expectation of the site number N_n (slot 2 + n);
;; coarse 0.0 (SPEC_S2 4; referee `Kernel2::site`).
;;   n: the site, 0..3.
(func $g_site (export "g_site") (param $n i32) (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_expect (i32.add (i32.const 2) (local.get $n))))
    (else (f64.const 0.0))))

;; $g_flux(n) -> f64 (export g_flux): fine the expectation of the link flux L_n.L_n (slot 6 + n);
;; coarse 0.0 (SPEC_S2 4; referee `Kernel2::flux`).
;;   n: the link, 0..2; link n joins sites n and n + 1.
(func $g_flux (export "g_flux") (param $n i32) (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_expect (i32.add (i32.const 6) (local.get $n))))
    (else (f64.const 0.0))))

;; $g_write(px, sx, sy, sz, ax, ay, tag, kind, flags): one 52-byte draw record at MARKS2 + 52
;; mark_count2, then mark_count2 + 1 (SPEC.md 7, SPEC_S2 4; the referee packs with
;; `holon_draw::Instance::pack_as`).
;;   px: pos x (pos y, z zero). sx, sy, sz: size. ax, ay: aux0, aux1. Each demoted to f32.
;;   tag: 0 a site or link, 1 the holon. kind: 7 Sphere, 8 Rod. flags: 0, or 1 | state2 << 1.
;; Writes the record: pos x @0, size @12 @16 @20, aux @24 @28, rgba @40..43 = (255, 255, 255, 255),
;; tag @44, kind @48, flags @50; angle @36, detail @49, variant @51 and the rest zero. Then header
;; mark_count2 @224.
;; Must not break: the record is zeroed first (six i64 and one i32: 48 + 4 = 52 bytes).
;; one 52-byte record at MARKS2 + mark_count2*52; bumps mark_count2.
;; pos = (px, 0, 0); size = (sx, sy, sz); aux = (ax, ay, 0); rgba white; angle, detail, variant 0.
(func $g_write
  (param $px f64) (param $sx f64) (param $sy f64) (param $sz f64)
  (param $ax f64) (param $ay f64)
  (param $tag i32) (param $kind i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS2) (i32.mul (i32.load offset=224 (i32.const 0)) (i32.const 52))))
  ;; zero the 52 bytes
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  (f32.store offset=0 (local.get $p) (f32.demote_f64 (local.get $px)))    ;; pos x
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $sx)))   ;; size x
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $sy)))   ;; size y
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (local.get $sz)))   ;; size z
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))   ;; aux0
  (f32.store offset=28 (local.get $p) (f32.demote_f64 (local.get $ay)))   ;; aux1
  (i32.store8 offset=40 (local.get $p) (i32.const 255))                   ;; r
  (i32.store8 offset=41 (local.get $p) (i32.const 255))                   ;; g
  (i32.store8 offset=42 (local.get $p) (i32.const 255))                   ;; b
  (i32.store8 offset=43 (local.get $p) (i32.const 255))                   ;; a
  (i32.store offset=44 (local.get $p) (local.get $tag))                   ;; tag
  (i32.store8 offset=48 (local.get $p) (local.get $kind))                 ;; kind
  (i32.store8 offset=50 (local.get $p) (local.get $flags))                ;; flags
  (i32.store offset=224 (i32.const 0)
    (i32.add (i32.load offset=224 (i32.const 0)) (i32.const 1))))         ;; mark_count2

;; $g_marks: the draw list (SPEC_S2 4, "Marks"; referee `Kernel2::write_marks`). mark_count2 <- 0;
;; then, fine only, the four sites n = 0..3 as Spheres at (n - 1.5, 0, 0), radius r = 0.25 N_n,
;; aux0 = N_n; and the three links n = 0..2 as Rods at (n - 1.0, 0, 0), size (1, w, w) with
;; w = 0.125 L_n.L_n, aux0 = the flux. Then the holon, always, last: a Sphere at the centre, size
;; (2, 2, 2), aux = (energy, Casimir), tag 1, flags 1 | state2 << 1.
;; Reads STATE2 (through $g_site, $g_flux, $g_energy, $g_casimir), header state2.  Writes MARKS2,
;; header mark_count2.
;; Must not break: the holon is written last and alone (plant holon_first, gate G7).
(func $g_marks
  (local $n i32) (local $v f64)
  (i32.store offset=224 (i32.const 0) (i32.const 0))
  (if (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then
      (local.set $n (i32.const 0))
      (block $sd
        ;; the four sites: one pass per site n = 0..3; tested at the top
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $n) (i32.const 4)))
          (local.set $v (call $g_site (local.get $n)))
          (call $g_write
            (f64.sub (f64.convert_i32_s (local.get $n)) (f64.const 1.5))
            (f64.mul (f64.const 0.25) (local.get $v))
            (f64.mul (f64.const 0.25) (local.get $v))
            (f64.mul (f64.const 0.25) (local.get $v))
            (local.get $v) (f64.const 0.0)
            (i32.const 0) (i32.const 7) (i32.const 0))
          (local.set $n (i32.add (local.get $n) (i32.const 1)))
          (br $sl)))
      (local.set $n (i32.const 0))
      ;; the three links: one pass per link n = 0..2; tested at the top
      (block $ld
        (loop $ll
          (br_if $ld (i32.ge_u (local.get $n) (i32.const 3)))
          (local.set $v (call $g_flux (local.get $n)))
          (call $g_write
            (f64.sub (f64.convert_i32_s (local.get $n)) (f64.const 1.0))
            (f64.const 1.0)
            (f64.mul (f64.const 0.125) (local.get $v))
            (f64.mul (f64.const 0.125) (local.get $v))
            (local.get $v) (f64.const 0.0)
            (i32.const 0) (i32.const 8) (i32.const 0))
          (local.set $n (i32.add (local.get $n) (i32.const 1)))
          (br $ll)))))
  ;; the holon, always, last: kind 7, tag 1, flags = 1 | state2 << 1
  (call $g_write
    (f64.const 0.0)
    (f64.const 2.0) (f64.const 2.0) (f64.const 2.0)
    (call $g_energy) (call $g_casimir)
    (i32.const 1) (i32.const 7)
    (i32.or (i32.const 1) (i32.shl (i32.load offset=200 (i32.const 0)) (i32.const 1)))))

;; g_frame(n) -> i32 (export, no $name): advance the chain n steps and draw once (SPEC_S2 4; referee
;; `Kernel2::frame`). 1. The transition: want fine iff cpp2 <= 1.0; fine and want coarse ->
;; $g_coarsen, and if it refuses the tier stays fine (one attempt, and one refusal, per call made
;; while coarse is wanted); coarse and want fine -> $g_refine. 2. Fine: $g_step n times (none if
;; n <= 0); coarse: t2 <- t2 + n. 3. $g_marks.
;;   n: steps asked for. There is no cap on t2.
;; Result: mark_count2.
;; Must not break: the transition before the steps, the marks after.
(func (export "g_frame") (param $n i32) (result i32)
  (local $k i32) (local $want_fine i32)
  ;; 1. transition
  (local.set $want_fine (f64.le (f64.load offset=216 (i32.const 0)) (f64.const 1.0)))
  (if (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then
      (if (i32.eqz (local.get $want_fine))
        (then (drop (call $g_coarsen)))))
    (else
      (if (local.get $want_fine) (then (call $g_refine)))))
  ;; 2. the steps
  (if (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then
      (local.set $k (local.get $n))
      ;; fine: one pass is one step; tested at the top
      (block $done
        (loop $again
          (br_if $done (i32.le_s (local.get $k) (i32.const 0)))
          (call $g_step)
          (local.set $k (i32.sub (local.get $k) (i32.const 1)))
          (br $again))))
    (else
      ;; coarse: the steps are counted, not taken
      (i64.store offset=192 (i32.const 0)
        (i64.add (i64.load offset=192 (i32.const 0)) (i64.extend_i32_s (local.get $n))))))
  ;; 3. the draw list
  (call $g_marks)
  (i32.load offset=224 (i32.const 0)))

;; g_state_digest -> i64 (export, no $name): FNV-1a 64 (SPEC.md 7) over STATE2's 576 bytes, byte by
;; byte (SPEC_S2 4; referee `Kernel2::state_digest`). Reads STATE2.
;; FNV-1a 64 over STATE2's 576 bytes
(func (export "g_state_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $STATE2))
  (local.set $end (i32.add (global.get $STATE2) (i32.const 576)))
  ;; one pass folds one byte: h <- (h xor byte) * prime; tested at the top
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; g_marks_digest -> i64 (export, no $name): FNV-1a 64 over MARKS2 [0, 52 mark_count2), byte by byte
;; (SPEC_S2 4; referee `Kernel2::marks_digest`). Reads MARKS2, header mark_count2 @224.
;; FNV-1a 64 over MARKS2 [0, mark_count2 * 52)
(func (export "g_marks_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $MARKS2))
  (local.set $end
    (i32.add (global.get $MARKS2) (i32.mul (i32.load offset=224 (i32.const 0)) (i32.const 52))))
  ;; one pass folds one byte; tested at the top
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))
