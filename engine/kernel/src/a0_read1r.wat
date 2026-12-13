;; =====================================================================================================
;; a0_read1r.wat -- tier S1R, the read: 4,096 waves on the beat, each read once a beat at its word's place.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   4,096 waves, each with its own momentum, and each carrying a small three-arrow, its flavour. Every
;;   beat has fifteen steps; at each step the arrow of every wave turns a little, by an amount set by
;;   that wave's momentum along the step's direction. Once a beat, at the place its word names, every
;;   arrow is read: the part along one line is kept whole and the part across it shrinks a little.
;;   Read after one frame or after two, the waves hold a third or two thirds of a whole-beat read.
;;
;; WHY IT EXISTS.
;;   It carries the beat and the read on the kernel, bit for bit with a referee, so the thirds of step 3
;;   and the "no change, no offset" of step 5 are read off the shipped engine. Campaign 101 (SPEC_S1R),
;;   on the record of conformance/omega/KERNEL_READ2_RESULTS.md and BEAT_CYCLE1_RESULTS.md. Its gates:
;;   R2 thirds (a read placed after one and two frames gives 1/3 and 2/3 of the whole-beat offset within
;;   0.2 %), R3 no change no offset, R4 the turn is a turn, R5 closure (SPEC_S1R 7).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 3, "what a read does" (story.rs, scene 3): "A read looks along one line. What lies along that
;;   line is kept whole. What lies across it fades a little." The rung's live scene is drawn from
;;   holon_closure::held_reads; the read here is the same read. Rung 6, "the three phase beat": "A
;;   thing's electric charge is where in the beat it is read"; place1r is that place.
;;   Straight line step 2 (the beat), step 3 (the thirds), step 5 (no change, no matter).
;;
;; LEAN.
;;   lean/CIRISHolon/Read.lean, `read`: read n e v = e v + (1 - e)(n . v) n. $r1_beat's read is this
;;   definition with n = (N0, 0, 1/2) and keep e. `read_axis` (the axis is left alone), `read_across`
;;   (across it, times e), `read_mixture` (a read of keep cos 2 theta is the mixture of doing nothing
;;   and the half-turn about the axis: underneath, reversible steps with a bath let go).
;;   lean/CIRISHolon/StraightLine.lean, `beat_list` (the fifteen sub-steps packed below),
;;   `cum_eq_cumW` (the turn per sub-step is 1 - cos(size x k_axis): TABLE1R), `step3_thirds` and
;;   `thirds_every_place` (the group of three read at 5 and 10 holds 1/3 and 2/3), and
;;   `step5_no_change_no_matter` (flag bit 0: a read that does not change leaves no offset).
;;   The 16 momenta per axis are the same on every axis, so the 4,096 modes are closed under turning
;;   the axes: the reading P sums whole groups of three, the object step 3 names.
;;
;; SPEC.    engine/kernel/SPEC_S1R.md sections 1 to 4 (frozen 2026-12-02, with its amendment).
;; REFEREE. engine/crates/holon-kernel-ref/src/read1r.rs, `Read1R` (`init`, `beat`, `read`, `frame`,
;;          `reading`, `digest`, `norm_max`, `write_marks`); table generator `table1r`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; layout SPEC_S1R 3).
;;   $HEAD1R  0x1E90000, 64 bytes: t1r i64 @0 (beats taken), T1r i32 @8 (beats in the run), place1r i32 @12
;;            (where in the beat the read falls), state1r i32 @16 (0 fine, 1 coarse), mark_count1r i32 @20,
;;            bank_t1r i64 @24, cpp1r f64 @32 (cells per device pixel), p_coarse1r f64 @40,
;;            flags1r i32 @48 (bit 0: the read does not change; bit 1: no read).
;;   $TABLE1R 0x1E90100, 32 f64 (data, generated fragment a1_table1r.wat): G[c-1][m] = 1 - cos(c k_m).
;;   $FLAV1R  0x1E91000, 4096 x 24 bytes: mode i's flavour f_0, f_1, f_2 (f64), i = m_1 + 16 (m_2 + 16 m_3).
;;   $BANK1R  0x1EA9000, same layout: the flavours held while the view is coarse.
;;   $MARKS1R 0x1EC1000, 4097 x 52 bytes: one Instance record per mode and the holon (SPEC.md 7).
;;   Shared with S0: $LEDGER (0x10000) and ledger_count (header @60 at address 0, S0's field).
;;
;; CALLS.   nothing outside this fragment. Reads globals $HEAD1R $TABLE1R $FLAV1R $BANK1R $MARKS1R $LEDGER.
;; EXPORTS. r1_init, r1_set_view, r1_frame, r1_p, r1_t, r1_digest, r1_marks_digest, r1_norm_max.
;; CERTIFIED. engine/kernel/S1R_RESULTS.md; pins1r.json, pins1r.sha256; gate1r.mjs, plants1r.mjs;
;;          scripts word, still, unread, zoom1r, refuse (SPEC_S1R 6).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. Every operation on carried state is f64 add, subtract,
;; multiply or divide in the order SPEC_S1R writes; no sqrt, no host function. The beat runs mode by
;; mode in index order. Each sum is in index order from +0.0.
;;
;; CONSTANTS.
;;   N0 = f64 bits 0x3FEBB67AE8584CAA = 0.8660254037844386, the double nearest sqrt(3)/2 = sin 60 deg:
;;        the read axis is n = (sin 60 deg, 0, cos 60 deg) = (N0, 0.0, 0.5) (KERNEL_READ2_STAKE.md).
;;        Written inline as (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)) at each use.
;;   Axis schedule (a-1, 2 bits per sub-step, sub-step s at bits 2s):
;;   0 1 2 1 0 | 1 2 0 2 1 | 2 0 1 0 2 = 0x21262464: the beat's three frames, axes turned one place each
;;        frame (StraightLine `beat_list`).
;;   Size-2 sub-steps are s = 2, 7, 12: mask 0x1084: the full step at the centre of each frame; every
;;        other sub-step is a half step of size 1.
;; =====================================================================================================

;; $r1_zero(base, bytes): zero [base, base + bytes) with i32 stores (bytes a multiple of 4; no bulk
;; memory). Writes the range; reads nothing.
(func $r1_zero (param $base i32) (param $bytes i32)
  (local $p i32) (local $end i32)
  (local.set $p (local.get $base))
  (local.set $end (i32.add (local.get $base) (local.get $bytes)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l))))

;; $r1_copy(dst, src): copy 98,304 bytes (4,096 modes x 24 bytes, one flavour region) from src to dst
;; by i64 words. Copies bits; no arithmetic. Used for FLAV1R <-> BANK1R.
(func $r1_copy (param $dst i32) (param $src i32)
  (local $k i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (i32.const 98304)))
      (i64.store (i32.add (local.get $dst) (local.get $k))
        (i64.load (i32.add (local.get $src) (local.get $k))))
      (local.set $k (i32.add (local.get $k) (i32.const 8)))
      (br $l))))

;; r1_init(T, place, flags) -> i32 (export): start a run of T beats with the read at `place`
;; (SPEC_S1R 4).
;;   T: beats in the run, one of 16, 32, ..., 4096.
;;   place: where in the beat the read falls, 0..15: before sub-step `place`, or after sub-step 14 at 15.
;;          A particle's step bits (s_1, s_2, s_3) give place = 5 (s_1 + s_2 + s_3): after that many
;;          frames of the beat.
;;   flags: bit 0, the read does not change (x = 0 every beat); bit 1, the read is skipped.
;; Returns 1; or 0 and changes nothing when an argument is refused (script "refuse").
;; Writes HEAD1R, FLAV1R, BANK1R, MARKS1R (not TABLE1R) and S0's ledger_count.
(func $r1_init (export "r1_init") (param $T i32) (param $place i32) (param $flags i32) (result i32)
  (local $i i32) (local $p i32)
  ;; refuse (change nothing) unless T in {16..4096 powers of two}, place in 0..15, flags in 0..3
  (if (i32.eqz (i32.or (i32.or
        (i32.eq (local.get $T) (i32.const 16)) (i32.eq (local.get $T) (i32.const 32)))
      (i32.or (i32.or
        (i32.eq (local.get $T) (i32.const 64)) (i32.eq (local.get $T) (i32.const 128)))
      (i32.or (i32.or
        (i32.eq (local.get $T) (i32.const 256)) (i32.eq (local.get $T) (i32.const 512)))
      (i32.or (i32.or
        (i32.eq (local.get $T) (i32.const 1024)) (i32.eq (local.get $T) (i32.const 2048)))
        (i32.eq (local.get $T) (i32.const 4096)))))))
    (then (return (i32.const 0))))
  (if (i32.gt_u (local.get $place) (i32.const 15)) (then (return (i32.const 0))))
  (if (i32.gt_u (local.get $flags) (i32.const 3)) (then (return (i32.const 0))))
  ;; zero the header (t1r, state1r, mark_count1r, bank_t1r, p_coarse1r back to zero) and the regions
  (call $r1_zero (global.get $HEAD1R) (i32.const 64))
  (call $r1_zero (global.get $FLAV1R) (i32.const 98304))
  (call $r1_zero (global.get $BANK1R) (i32.const 98304))
  (call $r1_zero (global.get $MARKS1R) (i32.const 213044))   ;; 4097 * 52
  ;; the start f = n = (N0, 0.0, 0.5) in every mode
  ;;    Every wave starts on the read's own axis: a read would leave it alone (Read.lean `read_axis`).
  (local.set $p (global.get $FLAV1R))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.const 4096)))
      (f64.store (local.get $p) (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)))   ;; f_0 = N0
      (f64.store offset=8 (local.get $p) (f64.const 0.0))                                ;; f_1
      (f64.store offset=16 (local.get $p) (f64.const 0.5))                               ;; f_2
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (i32.store offset=8 (global.get $HEAD1R) (local.get $T))        ;; T1r
  (i32.store offset=12 (global.get $HEAD1R) (local.get $place))   ;; place1r
  (i32.store offset=48 (global.get $HEAD1R) (local.get $flags))   ;; flags1r
  (f64.store offset=32 (global.get $HEAD1R) (f64.const 1.0))      ;; cpp1r: fine
  (i32.store offset=60 (i32.const 0) (i32.const 0))   ;; ledger_count
  ;;    S0's header field at address 0 @60: the ledger is shared and each tier's init clears it.
  (i32.const 1))

;; r1_set_view(cpp) (export): store the view, cells per device pixel. The tier is fine iff cpp <= 1.0;
;; the next r1_frame coarsens or refines to match (SPEC_S1R 4). Its price is cpp1r.
(func $r1_set_view (export "r1_set_view") (param $cpp f64)
  (f64.store offset=32 (global.get $HEAD1R) (local.get $cpp)))

;; $r1_post(dir, quantity): one ledger row (t = t1r, tier = 16, dir, quantity, price = cpp1r); stops at
;; 256 rows (as $w3_post). dir 1 = coarsened, dir 2 = refined; quantity = the reading P then.
;; Row r is 32 bytes at $LEDGER + 32 r: t i64 @0, tier i32 @8, dir i32 @12, quantity f64 @16,
;; price f64 @24 (SPEC.md 6). Writes the row and S0's ledger_count @60.
(func $r1_post (param $dir i32) (param $quantity f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))   ;; ledger_count
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load (global.get $HEAD1R)))       ;; t = t1r
  (i32.store offset=8 (local.get $row) (i32.const 16))                        ;; tier 16 = S1R
  (i32.store offset=12 (local.get $row) (local.get $dir))
  (f64.store offset=16 (local.get $row) (local.get $quantity))
  (f64.store offset=24 (local.get $row) (f64.load offset=32 (global.get $HEAD1R)))   ;; price = cpp1r
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))   ;; ledger_count + 1

;; $r1_P -> f64: the reading P, how much of the waves lies along the read's axis, averaged over the
;; modes (SPEC_S1R 2, the reading; referee `Read1R::reading`). No unit; 1 at the start.
;; SPEC section 2, the reading: P = S / 4096.0, S the sum in index order from 0.0 of (f_0*N0 + f_2*0.5)
;; The term is n . f (f_1 is across the axis and has no part along it). Reads FLAV1R.
(func $r1_P (result f64)
  (local $s f64) (local $p i32) (local $end i32)
  (local.set $s (f64.const 0.0))
  (local.set $p (global.get $FLAV1R))
  (local.set $end (i32.add (global.get $FLAV1R) (i32.const 98304)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $s
        (f64.add (local.get $s)
          (f64.add
            (f64.mul (f64.load (local.get $p)) (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)))   ;; f_0*N0
            (f64.mul (f64.load offset=16 (local.get $p)) (f64.const 0.5)))))                          ;; f_2*0.5
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (br $l)))
  (f64.div (local.get $s) (f64.const 4096.0)))

;; $r1_beat(t): one beat, beat number t of T1r, over every mode (SPEC_S1R 2: one beat t (i64), mode by
;; mode in index order: fifteen sub-steps and the read at place1r). Referee `Read1R::beat`.
;; Reads HEAD1R (T1r, place1r, flags1r) and TABLE1R; reads and writes FLAV1R.
;; Must not break: the order of operations below is the SPEC's, character for character; the read
;; falls at the top of iteration s = place1r, before that sub-step.
(func $r1_beat (param $t i64)
  (local $Tf f64) (local $x f64) (local $delta f64) (local $h f64) (local $e f64)
  (local $i i32) (local $s i32) (local $p i32) (local $place i32) (local $fl i32) (local $skip i32)
  (local $axis i32) (local $c1 i32) (local $m i32)
  (local $f0 f64) (local $f1 f64) (local $f2 f64)
  (local $u f64) (local $q f64) (local $w f64) (local $cc f64) (local $ss f64)
  (local $d f64) (local $p0 f64) (local $p2 f64) (local $nf0 f64)
  (local.set $Tf (f64.convert_i32_s (i32.load offset=8 (global.get $HEAD1R))))   ;; f64(T1r)
  (local.set $place (i32.load offset=12 (global.get $HEAD1R)))
  (local.set $fl (i32.load offset=48 (global.get $HEAD1R)))
  ;; x = t / T, how far through the run this beat is, 0 to (T-1)/T: the read changes as x moves.
  (local.set $x (f64.div (f64.convert_i64_s (local.get $t)) (local.get $Tf)))
  ;; flag bit 0: hold x at 0, so the turn and the read are the same every beat (gate R3, step 5)
  (if (i32.and (local.get $fl) (i32.const 1)) (then (local.set $x (f64.const 0.0))))
  ;; flag bit 1: skip the read (gate R4: with no read the turns keep every length)
  (local.set $skip (i32.and (i32.shr_u (local.get $fl) (i32.const 1)) (i32.const 1)))
  ;; delta = (PHI / f64(T)) * (1.0 + x); h = (2.0 / f64(T)) * (1.5 - x); PHI = 2.0
  ;;    delta: the turn's scale this beat; h: the read's width this beat (KERNEL_READ2_STAKE.md, with
  ;;    Phi = 2 as in BEAT_CYCLE1). The 2.0 in delta is PHI; the 2.0 in h is the width's own factor.
  (local.set $delta
    (f64.mul (f64.div (f64.const 2.0) (local.get $Tf)) (f64.add (f64.const 1.0) (local.get $x))))
  (local.set $h
    (f64.mul (f64.div (f64.const 2.0) (local.get $Tf)) (f64.sub (f64.const 1.5) (local.get $x))))
  ;; e = (1.0 - 0.5*h) / (1.0 + 0.5*h)
  ;;    e is the read's keep (Read.lean's e): the share of what lies across the axis that survives the
  ;;    read. KERNEL-READ-2 keeps exp(-h); SPEC_S1R writes it as this ratio of add, multiply and
  ;;    divide, which agrees with exp(-h) to order h^3.
  (local.set $e
    (f64.div
      (f64.sub (f64.const 1.0) (f64.mul (f64.const 0.5) (local.get $h)))
      (f64.add (f64.const 1.0) (f64.mul (f64.const 0.5) (local.get $h)))))
  (local.set $p (global.get $FLAV1R))
  (block $done
   (loop $modes
    ;; one mode i: load its flavour, run its beat in locals, store it back
    (br_if $done (i32.ge_u (local.get $i) (i32.const 4096)))
    (local.set $f0 (f64.load (local.get $p)))
    (local.set $f1 (f64.load offset=8 (local.get $p)))
    (local.set $f2 (f64.load offset=16 (local.get $p)))
    (local.set $s (i32.const 0))
    ;; s = 0..15: at the top of iteration s the read falls if s = place1r; sub-step s runs for s < 15
    (block $sd
     (loop $sl
      (if (i32.and (i32.eq (local.get $s) (local.get $place)) (i32.eqz (local.get $skip)))
        (then
          ;; THE READ (SPEC_S1R 2; Read.lean `read` with n = (N0, 0, 0.5)):
          ;;   d = n . f; p = d n, the part along the axis;
          ;;   f' = p + e (f - p): the part along the axis kept whole, the part across it times e.
          (local.set $d
            (f64.add
              (f64.mul (local.get $f0) (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)))   ;; f_0*N0
              (f64.mul (local.get $f2) (f64.const 0.5))))                                      ;; f_2*0.5
          (local.set $p0 (f64.mul (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)) (local.get $d)))   ;; p_0 = N0*d
          (local.set $p2 (f64.mul (f64.const 0.5) (local.get $d)))                                         ;; p_2 = 0.5*d
          (local.set $f0
            (f64.add (local.get $p0)
              (f64.mul (local.get $e) (f64.sub (local.get $f0) (local.get $p0)))))
          ;; n has no f_1 part, so p_1 = 0 and f_1' = e * f_1
          (local.set $f1 (f64.mul (local.get $e) (local.get $f1)))
          (local.set $f2
            (f64.add (local.get $p2)
              (f64.mul (local.get $e) (f64.sub (local.get $f2) (local.get $p2)))))))
      (br_if $sd (i32.eq (local.get $s) (i32.const 15)))
      ;; sub-step s: axis a-1 from the packed schedule, size from the mask 0x1084
      ;;    axis = (0x21262464 >> 2s) & 3; c1 = c - 1 = (0x1084 >> s) & 1; m = m_axis, mode i's
      ;;    momentum index on that axis, 4 bits of i per axis.
      (local.set $axis
        (i32.and (i32.shr_u (i32.const 0x21262464) (i32.shl (local.get $s) (i32.const 1))) (i32.const 3)))
      (local.set $c1
        (i32.and (i32.shr_u (i32.const 0x1084) (local.get $s)) (i32.const 1)))
      (local.set $m
        (i32.and (i32.shr_u (local.get $i) (i32.shl (local.get $axis) (i32.const 2))) (i32.const 15)))
      ;; u = 0.5 * (delta * G[c-1][m_a])
      ;;    THE TURN. G[c-1][m] = 1 - cos(c k_m), the turn a hop of size c gives a wave of momentum
      ;;    k_m along the hop's axis (StraightLine `gturn`, `cum_eq_cumW`); TABLE1R + 8 (16 (c-1) + m).
      ;;    u is half the turn's angle; the Cayley form below turns by 2 atan(u), close to delta * G.
      (local.set $u
        (f64.mul (f64.const 0.5)
          (f64.mul (local.get $delta)
            (f64.load
              (i32.add (global.get $TABLE1R)
                (i32.shl
                  (i32.add (i32.shl (local.get $c1) (i32.const 4)) (local.get $m))
                  (i32.const 3)))))))
      ;; Cayley turn: q = u*u; w = 1 + q; cc = (1 - q)/w; ss = (u + u)/w. cc^2 + ss^2 = 1 exactly in
      ;; exact arithmetic: a true turn with no cos, sin or sqrt.
      (local.set $q (f64.mul (local.get $u) (local.get $u)))
      (local.set $w (f64.add (f64.const 1.0) (local.get $q)))
      (local.set $cc (f64.div (f64.sub (f64.const 1.0) (local.get $q)) (local.get $w)))
      (local.set $ss (f64.div (f64.add (local.get $u) (local.get $u)) (local.get $w)))
      ;; turn (f_0, f_1) about f_2: f_0' = cc f_0 - ss f_1, f_1' = ss f_0 + cc f_1, both from the OLD
      ;; f_0 (held in $nf0 until f_1 is done); f_2 unchanged. The turn carries f off the read's axis;
      ;; the read pulls it back: that is the cost of staying off the line (rung 3).
      (local.set $nf0
        (f64.sub (f64.mul (local.get $cc) (local.get $f0)) (f64.mul (local.get $ss) (local.get $f1))))
      (local.set $f1
        (f64.add (f64.mul (local.get $ss) (local.get $f0)) (f64.mul (local.get $cc) (local.get $f1))))
      (local.set $f0 (local.get $nf0))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $sl)))
    (f64.store (local.get $p) (local.get $f0))
    (f64.store offset=8 (local.get $p) (local.get $f1))
    (f64.store offset=16 (local.get $p) (local.get $f2))
    (local.set $p (i32.add (local.get $p) (i32.const 24)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $modes))))

;; $r1_write(px, py, pz, sx, sy, sz, ax, alpha, tag, kind, flags): one 52-byte Instance record (SPEC.md 7)
;; at MARKS1R + mark_count1r*52; bumps mark_count1r. angle = detail = variant = 0.
;;   pos (px, py, pz) and size (sx, sy, sz) in cells, aux.x = ax; all demoted to f32.
;;   alpha 0..255; rgb is white. Record: pos @0, size @12, aux @24, angle @36, rgba @40, tag @44,
;;   kind @48, detail @49, flags @50, variant @51. All 52 bytes are zeroed first.
(func $r1_write (param $px f64) (param $py f64) (param $pz f64)
  (param $sx f64) (param $sy f64) (param $sz f64) (param $ax f64)
  (param $alpha i32) (param $tag i32) (param $kind i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS1R) (i32.mul (i32.load offset=20 (global.get $HEAD1R)) (i32.const 52))))
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  (f32.store offset=0 (local.get $p) (f32.demote_f64 (local.get $px)))
  (f32.store offset=4 (local.get $p) (f32.demote_f64 (local.get $py)))
  (f32.store offset=8 (local.get $p) (f32.demote_f64 (local.get $pz)))
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (local.get $sz)))
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (local.get $alpha))
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (local.get $kind))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  (i32.store offset=20 (global.get $HEAD1R)
    (i32.add (i32.load offset=20 (global.get $HEAD1R)) (i32.const 1))))

;; $r1_marks: the draw list (SPEC_S1R 4, marks; referee `Read1R::write_marks`). Writes MARKS1R and
;; mark_count1r. Fine: one Box (kind 5) per mode, in index order, at its momentum (m_1 - 8, m_2 - 8,
;; m_3 - 8), its glow the share w = n . f along the read axis. Coarse: none. Always last: the holon,
;; a Sphere (kind 7) of size 8 carrying the reading P.
(func $r1_marks
  (local $i i32) (local $p i32) (local $w f64)
  (i32.store offset=20 (global.get $HEAD1R) (i32.const 0))
  (if (i32.eqz (i32.load offset=16 (global.get $HEAD1R)))
    (then
      (local.set $p (global.get $FLAV1R))
      (block $d
        (loop $l
          (br_if $d (i32.ge_u (local.get $i) (i32.const 4096)))
          ;; w = f_0*N0 + f_2*0.5, the same term as the reading
          (local.set $w
            (f64.add
              (f64.mul (f64.load (local.get $p)) (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)))
              (f64.mul (f64.load offset=16 (local.get $p)) (f64.const 0.5))))
          (call $r1_write
            (f64.convert_i32_s (i32.sub (i32.and (local.get $i) (i32.const 15)) (i32.const 8)))
            (f64.convert_i32_s
              (i32.sub (i32.and (i32.shr_u (local.get $i) (i32.const 4)) (i32.const 15)) (i32.const 8)))
            (f64.convert_i32_s (i32.sub (i32.shr_u (local.get $i) (i32.const 8)) (i32.const 8)))
            (f64.const 1.0) (f64.const 1.0) (f64.const 1.0)
            (local.get $w)
            ;; alpha = trunc(clamp(w, 0, 1) * 255): max then min, as the referee
            (i32.trunc_f64_u
              (f64.mul (f64.min (f64.max (local.get $w) (f64.const 0.0)) (f64.const 1.0)) (f64.const 255.0)))
            (i32.const 0) (i32.const 5) (i32.const 0))
          (local.set $p (i32.add (local.get $p) (i32.const 24)))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $l)))))
  ;; the holon, always, last: kind 7 (Sphere), size (8,8,8), aux f32(r1_p), tag 1, flags = 1 | state1r << 1
  (call $r1_write
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (f64.const 8.0) (f64.const 8.0) (f64.const 8.0)
    (call $r1_p)
    (i32.const 255) (i32.const 1) (i32.const 7)
    (i32.or (i32.const 1) (i32.shl (i32.load offset=16 (global.get $HEAD1R)) (i32.const 1)))))

;; r1_frame(n) -> i32 (export): the host's one call per drawn frame (SPEC_S1R 4, r1_frame, steps 1-4;
;; referee `Read1R::frame`). n: beats asked for. Returns mark_count1r.
;; Acuity: a coarse view (cpp1r > 1.0) stops carrying the modes, banks them and keeps only P and the
;; count of beats; a fine view again restores the bank and replays the beats missed, so the state is
;; bit for bit the one never coarsened (gate R5, closure).
;; Reads and writes HEAD1R, FLAV1R, BANK1R, MARKS1R, the ledger.
(func $r1_frame (export "r1_frame") (param $n i32) (result i32)
  (local $target i64) (local $k i32)
  ;; 1. the view: coarsen or refine
  (if (i32.eqz (i32.load offset=16 (global.get $HEAD1R)))   ;; state1r = 0, fine
    (then
      (if (f64.gt (f64.load offset=32 (global.get $HEAD1R)) (f64.const 1.0))   ;; cpp1r > 1.0: coarsen
        (then
          (f64.store offset=40 (global.get $HEAD1R) (call $r1_P))   ;; p_coarse1r <- P
          (call $r1_copy (global.get $BANK1R) (global.get $FLAV1R))
          (i64.store offset=24 (global.get $HEAD1R) (i64.load (global.get $HEAD1R)))   ;; bank_t1r <- t1r
          (i32.store offset=16 (global.get $HEAD1R) (i32.const 1))   ;; state1r <- 1
          (call $r1_post (i32.const 1) (call $r1_P)))))
    (else
      (if (f64.le (f64.load offset=32 (global.get $HEAD1R)) (f64.const 1.0))   ;; cpp1r <= 1.0: refine
        (then
          (local.set $target (i64.load (global.get $HEAD1R)))
          (call $r1_copy (global.get $FLAV1R) (global.get $BANK1R))
          (i64.store (global.get $HEAD1R) (i64.load offset=24 (global.get $HEAD1R)))   ;; t1r <- bank_t1r
          ;; replay beats bank_t1r .. target - 1 (bank_t1r <= target, so >= ends where != would)
          (block $rd
            (loop $rl
              (br_if $rd (i64.ge_u (i64.load (global.get $HEAD1R)) (local.get $target)))
              (call $r1_beat (i64.load (global.get $HEAD1R)))
              (i64.store (global.get $HEAD1R)
                (i64.add (i64.load (global.get $HEAD1R)) (i64.const 1)))
              (br $rl)))
          (i32.store offset=16 (global.get $HEAD1R) (i32.const 0))   ;; state1r <- 0
          (call $r1_post (i32.const 2) (call $r1_P))))))
  ;; 2. n <- min(n, T1r - wrap(t1r)); negative -> 0
  ;;    a run is T1r beats long; x = t / T stays below 1
  (local.set $k
    (i32.sub (i32.load offset=8 (global.get $HEAD1R)) (i32.wrap_i64 (i64.load (global.get $HEAD1R)))))
  (if (i32.gt_s (local.get $n) (local.get $k)) (then (local.set $n (local.get $k))))
  (if (i32.lt_s (local.get $n) (i32.const 0)) (then (local.set $n (i32.const 0))))
  ;; 3. fine: n beats, each followed by t1r + 1; coarse: t1r + n
  (if (i32.eqz (i32.load offset=16 (global.get $HEAD1R)))
    (then
      (block $fd
        (loop $fl
          (br_if $fd (i32.eqz (local.get $n)))
          (call $r1_beat (i64.load (global.get $HEAD1R)))
          (i64.store (global.get $HEAD1R)
            (i64.add (i64.load (global.get $HEAD1R)) (i64.const 1)))
          (local.set $n (i32.sub (local.get $n) (i32.const 1)))
          (br $fl))))
    (else
      (i64.store (global.get $HEAD1R)
        (i64.add (i64.load (global.get $HEAD1R)) (i64.extend_i32_s (local.get $n))))))
  ;; 4. marks
  (call $r1_marks)
  (i32.load offset=20 (global.get $HEAD1R)))

;; r1_p() -> f64 (export): the reading. Fine: P computed now ($r1_P); coarse: p_coarse1r, the P banked
;; when the view coarsened.
(func $r1_p (export "r1_p") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=16 (global.get $HEAD1R)))
    (then (call $r1_P))
    (else (f64.load offset=40 (global.get $HEAD1R)))))

;; r1_t() -> i64 (export): t1r, the beats taken.
(func $r1_t (export "r1_t") (result i64)
  (i64.load (global.get $HEAD1R)))

;; $r1_fnv(base, len) -> i64: FNV-1a 64 over [base, base + len), byte by byte (SPEC.md 7).
;;   offset basis 0xcbf29ce484222325, prime 0x100000001b3 (the published FNV-1a 64 constants).
(func $r1_fnv (param $base i32) (param $len i32) (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (local.get $base))
  (local.set $end (i32.add (local.get $base) (local.get $len)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; r1_digest() -> i64 (export): FNV-1a 64 over FLAV1R's 98,304 bytes: the whole carried state.
(func $r1_digest (export "r1_digest") (result i64)
  (call $r1_fnv (global.get $FLAV1R) (i32.const 98304)))

;; r1_marks_digest() -> i64 (export): FNV-1a 64 over MARKS1R [0, mark_count1r * 52): the marks only.
(func $r1_marks_digest (export "r1_marks_digest") (result i64)
  (call $r1_fnv (global.get $MARKS1R)
    (i32.mul (i32.load offset=20 (global.get $HEAD1R)) (i32.const 52))))

;; r1_norm_max() -> f64 (export): the longest flavour arrow, squared (gate R4: turns keep it at 1, reads
;; never lengthen it, Read.lean `read_contracts`).
;; the largest (f_0*f_0 + f_1*f_1) + f_2*f_2 over the modes, from 0.0, by f64.max in index order
;; $a starts at +0.0 (locals start at zero).
(func $r1_norm_max (export "r1_norm_max") (result f64)
  (local $a f64) (local $p i32) (local $end i32) (local $f0 f64) (local $f1 f64) (local $f2 f64)
  (local.set $p (global.get $FLAV1R))
  (local.set $end (i32.add (global.get $FLAV1R) (i32.const 98304)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $f0 (f64.load (local.get $p)))
      (local.set $f1 (f64.load offset=8 (local.get $p)))
      (local.set $f2 (f64.load offset=16 (local.get $p)))
      (local.set $a
        (f64.max (local.get $a)
          (f64.add
            (f64.add (f64.mul (local.get $f0) (local.get $f0)) (f64.mul (local.get $f1) (local.get $f1)))
            (f64.mul (local.get $f2) (local.get $f2)))))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (br $l)))
  (local.get $a))
