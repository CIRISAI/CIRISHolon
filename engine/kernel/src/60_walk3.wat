;; =====================================================================================================
;; 60_walk3.wat -- tier S1 and S1P, the walk in three axes, frame and beat.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A box of 64 by 64 by 64 half-cells; a cell is two half-cells. Every site holds two arrows of
;;   amplitude, u and d. A frame is five steps, one direction at a time: x, y, z, y, x. The steps move
;;   half a cell, half a cell, a whole cell, half a cell, half a cell. In each step the part of the
;;   thing that rides with that direction moves forward and the other part moves back, so nothing
;;   moves more than one cell in a frame. With the beat switched on, three frames make a beat: the
;;   second frame starts with y and the third with z, so each direction takes each place once.
;;
;; WHY IT EXISTS.
;;   It carries the walk of steps 1 and 2 in three directions on the kernel, bit for bit with the
;;   referee: one cell per frame on every axis, and the beat that makes the three directions alike.
;;   S1 (SPEC_S1.md, engine/SCAFFOLD.md section 11) runs the frame; S1P (SPEC_S1P.md) adds the beat,
;;   three frames with the axes turned one place, the beat the read tier a0_read1r runs on
;;   (conformance/omega/BEAT_CYCLE1_RESULTS.md). The gates that read it: gate3.mjs J1 bits, J2
;;   conservation and reach, J4 fine meets coarse, J5 acuity, Y2 the tie with the exact arm
;;   (80_exact3); gate3p.mjs Q1 bits, Q2 the original stands, Q3 conservation, Q5 fine meets coarse,
;;   Q6 acuity. LORENTZ2 is staked on this tier (S1_RESULTS.md, branch (a)).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 1, "space and time come in pieces" (engine/crates/holon-draw-ladder/src/story.rs, scene 1):
;;   "Each frame steps through the three directions in turn. Three frames make one beat, and the
;;   directions trade places like a braid. Light moves one cell every frame, and nothing goes
;;   faster." The rung's live cloud is drawn from the referee, holon_closure::walk3::Walk3 with the
;;   cycle on: the walk of this fragment with cycle3 = 1. Straight line step 1 (one cell per frame)
;;   and step 2 (three frames with the directions turned one place make a beat; a frame is five
;;   steps, a beat fifteen).
;;
;; WHERE THE FRAME'S SCHEDULE IS WRITTEN.
;;   In $w3_step, as three explicit five-call sequences, one for each frame of the beat:
;;     frame r = 0: axes 1 2 3 2 1, sizes 1 1 2 1 1 half-cells (the only frame when cycle3 = 0);
;;     frame r = 1: axes 2 3 1 3 2, sizes 1 1 2 1 1;
;;     frame r = 2: axes 3 1 2 1 3, sizes 1 1 2 1 1;
;;   with r = t3 mod 3, read before the frame. Counted from 0, as Lean counts, the beat is
;;   0 1 2 1 0 | 1 2 0 2 1 | 2 0 1 0 2. It is the same schedule that a0_read1r.wat packs into the one
;;   constant 0x21262464 (two bits of axis per step) with its sizes in the mask 0x1084.
;;
;; LEAN.
;;   lean/CIRISHolon/StraightLine.lean, `frame` (frame r = the five sub-steps of axes turned r places,
;;   sizes 1 1 2 1 1; its doc names `Walk3::step`), `beat` and `beat_list` (the fifteen sub-steps,
;;   the schedule above), `frameOf` (frame n uses frame n mod 3): $w3_step computes them.
;;   `step1_one_cell_per_frame`: after n frames a site depends only on sites within n cells, and the
;;   mover reaches that edge; $w3_reach_fine reads it as reach3 at most 2 t3 half-cells (J2, Q3).
;;   `step2_three_frames_one_beat`: fifteen sub-steps; turning the axes carries each frame to the
;;   next; on the beat every axis gets the same hops; $w3_step with cycle3 = 1 runs that beat.
;;   `step12_five_is_least`: five sub-steps a b c b a are the fewest that give one frame.
;;   The sub-step here is Lean's `SubStep` (a hop along one axis by a whole number of half-cells).
;;
;; SPEC.    engine/kernel/SPEC_S1.md sections 1 (the walk, totals) and 4 (this fragment's functions);
;;          SPEC_S1P.md section 1 (the beat, cycle3, w3_cycle).
;; REFEREE. engine/crates/holon-closure/src/walk3.rs, `Walk3::new`, `Walk3::step` (and its private
;;          `sub`), `Walk3::norm`, `Walk3::m2`, `Walk3::reach`, `Walk3::cells_bytes`, field `cycle`;
;;          engine/crates/holon-kernel-ref/src/kernel3.rs, `Kernel3::init`, `Kernel3::cycle`,
;;          `Kernel3::cells_digest`. Bit for bit. The referee sweeps every site of the lattice; this
;;          fragment sweeps only the box the packet can have reached, the same bits (S1_RESULTS.md,
;;          "The first cut, made").
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; layout SPEC_S1 section 3).
;;   $CELLS3   0x0100000, 262144 sites x 32 bytes = 8388608 bytes: per site u_re @0, u_im @8,
;;             d_re @16, d_im @24, f64 each. Site (x, y, z) has index x + 64 (y + 64 z), at
;;             $CELLS3 + 32 x index. Neighbours wrap mod 64. The centre is (32, 32, 32).
;;   $SCRATCH3 0x0900000, same layout: the target of each sub-step.
;;   $BANK3    0x1100000, same layout: zeroed here, filled by 70_acuity3's coarsen.
;;   Header (base 0, S0's header page; SPEC_S1 3, SPEC_S1P 1): t3 i64 @128 (frames taken),
;;   state3 i32 @136 (0 fine, 1 coarse), bank_t3 i64 @144, cpp3 f64 @152 (half-cells per device
;;   pixel), mark_count3 i32 @160, budget_marks3 i32 @164, budget_work3 i32 @168, cycle3 i32 @176
;;   (0: the frame repeated; 1: the beat). S0's ledger_count i32 @60 is cleared by $w3_init (the
;;   ledger is shared; each tier's init clears it).
;;
;; CALLS.     nothing outside this fragment. Reads globals $CELLS3 $SCRATCH3 $BANK3 (00_memory).
;; CALLED BY. 70_acuity3.wat: $w3_step $w3_norm_fine $w3_m2_fine $w3_reach_fine $w3_copy $w3_zero
;;            $w3_box $w3_hi.
;; EXPORTS.   w3_init, w3_cycle, w3_cells_digest.
;; CERTIFIED. engine/kernel/S1_RESULTS.md (pins3.json, pins3.sha256; gate3.mjs, plants3.mjs; scripts
;;            straight3, zoom3, coarse13, exact3, tie of SPEC_S1 6); S1P_RESULTS.md (pins3p.json,
;;            pins3p.sha256; gate3p.mjs, plants3p.mjs; scripts straight3p, zoom3p, coarse12p, late,
;;            back, cold of SPEC_S1P 5).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. The gates compare bits. Each sub-step reads CELLS3 and
;; writes SCRATCH3 site by site in index order, then copies those sites back; every new value is formed
;; in SPEC_S1 1's order (one add or subtract of two loaded values, left operand first, then the
;; product with 0.5, the constant on the left). Every total is one sum in ascending site index from
;; +0.0. The axis-3 sub-step and every copy move bits (i64 load and store) and do no arithmetic. With
;; cycle3 = 0 the tier is S1 bit for bit. Every amplitude is an integer over 2^(4t) (2^44 on the beat
;; through frame 13), so the f64 walk is exact while 4t <= 53, to frame 13, the tier's cap; the
;; squares in the totals are rounded and their order fixes their bits.
;;
;; CONSTANTS.
;;   63, shifts 6 and 12: a coordinate is 6 bits (64 = 2^6 half-cells an axis); index = x | y << 6 |
;;       z << 12, which equals x + 64 (y + 64 z) for coordinates in 0..63.
;;   shift 5: 32 bytes a site (four f64).
;;   8388608 = 262144 sites x 32 bytes = 64^3 x 32: one whole region.
;;   32: the centre coordinate and the box's largest half-width.
;;   0.5: exact; the 1/2 of the projectors P+ and P- = (1 +- sigma_a) / 2.
;;   3: frames in a beat.
;;   65536, 262144: budget_marks3 (MARKS3 holds 65536 records) and budget_work3 (every site of the
;;       lattice) at init; 70_acuity3 allocates fine iff budget_work3 >= 262144.
;;   0xcbf29ce484222325, 0x100000001b3: FNV-1a 64's offset basis and prime (SPEC.md 7).
;; =====================================================================================================

;; $w3_addr(base, x, y, z) -> i32: the byte address in the region at `base` of the site at (x, y, z),
;; each coordinate wrapped into 0..63 (the lattice is periodic, SPEC_S1 1).
;;   base: a region base ($CELLS3 or $SCRATCH3). x, y, z: coordinates in half-cells, any i32; the
;;      wrap takes the low 6 bits, so -1 is 63.
;; Result: base + 32 x (x + 64 (y + 64 z)), each coordinate wrapped.  Reads nothing.  Writes nothing.
(func $w3_addr (param $base i32) (param $x i32) (param $y i32) (param $z i32) (result i32)
  (i32.add (local.get $base)
    (i32.shl
      (i32.or
        (i32.or
          (i32.and (local.get $x) (i32.const 63))
          (i32.shl (i32.and (local.get $y) (i32.const 63)) (i32.const 6)))
        (i32.shl (i32.and (local.get $z) (i32.const 63)) (i32.const 12)))
      (i32.const 5))))

;; $w3_rho(p) -> f64: how much of the thing sits at the site at byte address `p`, its four squared
;; amplitudes added: rho = ((u_re^2 + u_im^2) + d_re^2) + d_im^2 (SPEC_S1 1, totals; referee
;; `Walk3::rho`). No unit: a share of one thing.
;; Reads the site at p.  Must not break: the grouping, left to right as written; do not regroup.
(func $w3_rho (param $p i32) (result f64)
  (f64.add
    (f64.add
      (f64.add
        (f64.mul (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $p)))
        (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))
      (f64.mul (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p))))
    (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))))

;; $w3_zero(base): zero one whole region, 8388608 bytes = 262144 sites x 32 bytes, by eight-byte
;; slots, a hand loop (SPEC_S1 4; no bulk memory).
;;   base: a region base; used as the moving pointer.
;; Writes [base, base + 8388608).  Reads nothing.
(func $w3_zero (param $base i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $base) (i32.const 8388608)))
  ;; one pass zeroes one eight-byte slot; tested at the top
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $base) (local.get $end)))
      (i64.store (local.get $base) (i64.const 0))
      (local.set $base (i32.add (local.get $base) (i32.const 8)))
      (br $again))))

;; $w3_copy(dst, src): copy one whole region, 8388608 bytes, from src to dst by eight-byte slots
;; (SPEC_S1 4). The regions never overlap. Copies bits; no arithmetic. A copy here is a memory copy.
;;   dst, src: region bases; both used as moving pointers.
;; Reads [src, src + 8388608).  Writes [dst, dst + 8388608).
(func $w3_copy (param $dst i32) (param $src i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $src) (i32.const 8388608)))
  ;; one pass copies one eight-byte slot; tested at the top
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $src) (local.get $end)))
      (i64.store (local.get $dst) (i64.load (local.get $src)))
      (local.set $src (i32.add (local.get $src) (i32.const 8)))
      (local.set $dst (i32.add (local.get $dst) (i32.const 8)))
      (br $again))))

;; w3_init (export): start the walk. One thing at the centre site, at frame zero (SPEC_S1 4,
;; SPEC_S1P 1; referee `Walk3::new`, `Kernel3::init`).
;; Writes: zeroes CELLS3, SCRATCH3 and BANK3; the centre's u_re = 1.0 (u = (1, 0), d = (0, 0));
;; header t3, state3, bank_t3, cpp3, mark_count3, ledger_count, budget_marks3, budget_work3, cycle3.
;; Must not break: cycle3 is set to 0 here, so a new run starts as S1 whatever the last run was
;; (plant init_keeps_cycle3, gate Q2); it is stored last.
(func $w3_init (export "w3_init")
  (call $w3_zero (global.get $CELLS3))
  (call $w3_zero (global.get $SCRATCH3))
  (call $w3_zero (global.get $BANK3))
  ;; centre (32, 32, 32): u = (1, 0)
  ;;    The start is one thing, all of it in u, at the centre site (SPEC_S1 1, "Start").
  (f64.store offset=0
    (call $w3_addr (global.get $CELLS3) (i32.const 32) (i32.const 32) (i32.const 32))
    (f64.const 1))
  (i64.store offset=128 (i32.const 0) (i64.const 0))      ;; t3 = 0
  (i32.store offset=136 (i32.const 0) (i32.const 0))      ;; state3 = 0 (fine)
  (i64.store offset=144 (i32.const 0) (i64.const 0))      ;; bank_t3 = 0
  (f64.store offset=152 (i32.const 0) (f64.const 1))      ;; cpp3 = 1.0 half-cell a device pixel
  (i32.store offset=160 (i32.const 0) (i32.const 0))      ;; mark_count3 = 0
  (i32.store offset=60 (i32.const 0) (i32.const 0))       ;; ledger_count = 0 (S0's field, shared)
  (i32.store offset=164 (i32.const 0) (i32.const 65536))  ;; budget_marks3 = 65536
  ;; next: budget_work3 @168 = 262144 (every site), then cycle3 @176 = 0, stored last
  (i32.store offset=168 (i32.const 0) (i32.const 262144))
  (i32.store offset=176 (i32.const 0) (i32.const 0)))     ;; cycle3 = 0

;; $w3_box(extra) -> i32: r = min(2 t3 + extra, 32), the half-width in half-cells of the box about the
;; centre that can hold anything (SPEC_S1 1: nothing moves more than two half-cells along any axis in
;; a frame). S1's box is the walk's reach after t frames: step 1's light cone.
;;   extra: 0 for the box after t3 frames (the totals and marks); 2 for the box at the end of the
;;      frame now being taken (the sub-steps), since t3 is bumped only after the frame's five steps.
;; Result: half-cells; callers take lo = 32 - r, hi = $w3_hi(r).  Reads header t3 @128.
(func $w3_box (param $extra i32) (result i32)
  (local $r i32)
  (local.set $r
    (i32.add
      (i32.shl (i32.wrap_i64 (i64.load offset=128 (i32.const 0))) (i32.const 1))
      (local.get $extra)))
  ;; the smaller of r and 32
  (select (local.get $r) (i32.const 32) (i32.lt_s (local.get $r) (i32.const 32))))

;; $w3_hi(r) -> i32: hi = min(63, 32 + r), the box's last coordinate on each axis.
;;   r: the half-width from $w3_box, 0..32.
;; Result: a coordinate, 32..63.  Reads nothing.
(func $w3_hi (param $r i32) (result i32)
  (local $h i32)
  (local.set $h (i32.add (i32.const 32) (local.get $r)))
  (select (local.get $h) (i32.const 63) (i32.lt_s (local.get $h) (i32.const 63))))

;; $w3_copy_box(lo, hi): copy the 32-byte sites of the box lo..hi on every axis from SCRATCH3 to
;; CELLS3, in index order: the end of one sub-step (SPEC_S1 1, "then copies SCRATCH3 to CELLS3").
;;   lo, hi: box bounds in half-cells, 0 <= lo <= hi <= 63.
;; Reads SCRATCH3's box.  Writes CELLS3's box.  Copies bits (four i64 a site); no arithmetic.
;; The referee swaps its two buffers; the box holds every site that is not zero, so the cells match.
(func $w3_copy_box (param $lo i32) (param $hi i32)
  (local $x i32) (local $y i32) (local $z i32) (local $o i32)
  ;; three nested loops, z outer, x inner: ascending site index. Each is tested at the bottom and
  ;; runs at least once, since lo <= hi.
  (local.set $z (local.get $lo))
  (loop $zl
    (local.set $y (local.get $lo))
    (loop $yl
      (local.set $x (local.get $lo))
      (loop $xl
        ;; o = 32 x (x + 64 (y + 64 z)), the site's byte offset in either region
        (local.set $o
          (i32.shl
            (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
                    (i32.shl (local.get $z) (i32.const 12)))
            (i32.const 5)))
        ;; u_re, u_im, d_re, d_im as bits
        (i64.store offset=0 (i32.add (global.get $CELLS3) (local.get $o))
          (i64.load offset=0 (i32.add (global.get $SCRATCH3) (local.get $o))))
        (i64.store offset=8 (i32.add (global.get $CELLS3) (local.get $o))
          (i64.load offset=8 (i32.add (global.get $SCRATCH3) (local.get $o))))
        (i64.store offset=16 (i32.add (global.get $CELLS3) (local.get $o))
          (i64.load offset=16 (i32.add (global.get $SCRATCH3) (local.get $o))))
        (i64.store offset=24 (i32.add (global.get $CELLS3) (local.get $o))
          (i64.load offset=24 (i32.add (global.get $SCRATCH3) (local.get $o))))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br_if $xl (i32.le_u (local.get $x) (local.get $hi))))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br_if $zl (i32.le_u (local.get $z) (local.get $hi)))))

;; $w3_sub(axis, n): one sub-step S_axis(n), the travel along one axis (SPEC_S1 1; referee
;; `Walk3::sub`; Lean `SubStep`). The part of the spinor that rides with the axis (P+ = (1 + sigma_a)/2)
;; moves +n half-cells, the other part (P- = (1 - sigma_a)/2) moves -n:
;;   psi'(x) = P+_a psi(x - n e_a) + P-_a psi(x + n e_a),  m = x - n e_a (minus site), p = x + n e_a.
;;   axis: 1, 2 or 3 for x, y, z (SPEC_S1 counts axes from 1; Lean and the totals count from 0).
;;   n: the hop in half-cells, 1 or 2.
;; Reads CELLS3 (the minus and plus sites of every box site) and header t3 @128 (through $w3_box).
;; Writes SCRATCH3 for the sites of the box (half-width min(2 t3 + 2, 32)) in index order, then copies
;; those sites of SCRATCH3 to CELLS3. Sites outside the box are zero in CELLS3 and are never written;
;; SCRATCH3 can hold stale values outside the current box (after a coarsen or refine), but they are
;; never copied, so this is safe.
;; Must not break: each new value reads only CELLS3, which is not written until every box site of
;; SCRATCH3 is; the order of each add, subtract and multiply as SPEC_S1 1 writes it.
(func $w3_sub (param $axis i32) (param $n i32)
  (local $i i32) (local $x i32) (local $y i32) (local $z i32)
  (local $dx i32) (local $dy i32) (local $dz i32)
  (local $m i32) (local $p i32) (local $o i32) (local $k i32)
  (local $t1 f64) (local $t2 f64) (local $lo i32) (local $hi i32) (local $r i32)
  (local $pre f64) (local $pim f64) (local $qre f64) (local $qim f64)
  ;; the hop as a vector: n on the chosen axis, 0 on the other two
  (local.set $dx (select (local.get $n) (i32.const 0) (i32.eq (local.get $axis) (i32.const 1))))
  (local.set $dy (select (local.get $n) (i32.const 0) (i32.eq (local.get $axis) (i32.const 2))))
  (local.set $dz (select (local.get $n) (i32.const 0) (i32.eq (local.get $axis) (i32.const 3))))
  ;; the box at the end of this frame: within a frame no axis moves more than two half-cells
  (local.set $r (call $w3_box (i32.const 2)))
  (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
  (local.set $hi (call $w3_hi (local.get $r)))
  ;; THE TRAVEL. Three nested loops, z outer, x inner: every box site in ascending index. Each loop
  ;; is tested at the bottom and runs at least once, since lo <= hi.
  (local.set $z (local.get $lo))
  (loop $zl
   (local.set $y (local.get $lo))
   (loop $yl
    (local.set $x (local.get $lo))
    (loop $site
    ;; i: the site's index; m, p: the minus and plus sites' addresses in CELLS3 (wrapped);
    ;; o: the site's address in SCRATCH3
    (local.set $i
      (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
              (i32.shl (local.get $z) (i32.const 12))))
    (local.set $m (call $w3_addr (global.get $CELLS3)
      (i32.sub (local.get $x) (local.get $dx)) (i32.sub (local.get $y) (local.get $dy)) (i32.sub (local.get $z) (local.get $dz))))
    (local.set $p (call $w3_addr (global.get $CELLS3)
      (i32.add (local.get $x) (local.get $dx)) (i32.add (local.get $y) (local.get $dy)) (i32.add (local.get $z) (local.get $dz))))
    (local.set $o (i32.add (global.get $SCRATCH3) (i32.shl (local.get $i) (i32.const 5))))
    (if (i32.eq (local.get $axis) (i32.const 1))
      (then
        ;; axis 1 (sigma_1): t1 = u(m) + d(m); t2 = u(p) - d(p); u' = 0.5 (t1 + t2); d' = 0.5 (t1 - t2),
        ;; once for the real parts and once for the imaginary parts.
        ;; axis 1: k = 0 is re (u @0, d @16), k = 1 is im (u @8, d @24)
        ;;    k is the byte offset 0 then 8; one pass of the loop per part, tested at the bottom.
        (local.set $k (i32.const 0))
        (loop $comp
          (local.set $t1
            (f64.add
              (f64.load (i32.add (local.get $m) (local.get $k)))
              (f64.load offset=16 (i32.add (local.get $m) (local.get $k)))))
          (local.set $t2
            (f64.sub
              (f64.load (i32.add (local.get $p) (local.get $k)))
              (f64.load offset=16 (i32.add (local.get $p) (local.get $k)))))
          ;; u' = 0.5 (t1 + t2)
          (f64.store (i32.add (local.get $o) (local.get $k))
            (f64.mul (f64.const 0.5) (f64.add (local.get $t1) (local.get $t2))))
          ;; d' = 0.5 (t1 - t2)
          (f64.store offset=16 (i32.add (local.get $o) (local.get $k))
            (f64.mul (f64.const 0.5) (f64.sub (local.get $t1) (local.get $t2))))
          (local.set $k (i32.add (local.get $k) (i32.const 8)))
          (br_if $comp (i32.lt_u (local.get $k) (i32.const 16))))))
    (if (i32.eq (local.get $axis) (i32.const 2))
      (then
        ;; axis 2 (sigma_2): P+ psi = (1/2) (u - i d, i (u - i d)) and P- psi = (1/2) (u + i d,
        ;; -i (u + i d)). So p = u(m) - i d(m) and q = u(p) + i d(p), in parts:
        ;; p_re = u_re(m) + d_im(m); p_im = u_im(m) - d_re(m); q_re = u_re(p) - d_im(p);
        ;; q_im = u_im(p) + d_re(p); then u' = 0.5 (p + q) and d' = 0.5 i (p - q), that is
        ;; d'_re = 0.5 (q_im - p_im), d'_im = 0.5 (p_re - q_re).
        (local.set $pre (f64.add (f64.load offset=0 (local.get $m)) (f64.load offset=24 (local.get $m))))
        (local.set $pim (f64.sub (f64.load offset=8 (local.get $m)) (f64.load offset=16 (local.get $m))))
        (local.set $qre (f64.sub (f64.load offset=0 (local.get $p)) (f64.load offset=24 (local.get $p))))
        (local.set $qim (f64.add (f64.load offset=8 (local.get $p)) (f64.load offset=16 (local.get $p))))
        ;; u'_re, u'_im, d'_re, d'_im
        (f64.store offset=0 (local.get $o)
          (f64.mul (f64.const 0.5) (f64.add (local.get $pre) (local.get $qre))))
        (f64.store offset=8 (local.get $o)
          (f64.mul (f64.const 0.5) (f64.add (local.get $pim) (local.get $qim))))
        (f64.store offset=16 (local.get $o)
          (f64.mul (f64.const 0.5) (f64.sub (local.get $qim) (local.get $pim))))
        (f64.store offset=24 (local.get $o)
          (f64.mul (f64.const 0.5) (f64.sub (local.get $pre) (local.get $qre))))))
    (if (i32.eq (local.get $axis) (i32.const 3))
      (then
        ;; u' = u(m), d' = d(p)
        ;;    axis 3 (sigma_3) is diagonal: u is the part that rides with the axis and comes from the
        ;;    minus site, d rides against it and comes from the plus site. Bits move; no arithmetic.
        (i64.store offset=0 (local.get $o) (i64.load offset=0 (local.get $m)))
        (i64.store offset=8 (local.get $o) (i64.load offset=8 (local.get $m)))
        (i64.store offset=16 (local.get $o) (i64.load offset=16 (local.get $p)))
        (i64.store offset=24 (local.get $o) (i64.load offset=24 (local.get $p)))))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br_if $site (i32.le_u (local.get $x) (local.get $hi))))
    (local.set $y (i32.add (local.get $y) (i32.const 1)))
    (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
   (local.set $z (i32.add (local.get $z) (i32.const 1)))
   (br_if $zl (i32.le_u (local.get $z) (local.get $hi))))
  ;; every box site of SCRATCH3 is written: copy the box back to CELLS3
  (call $w3_copy_box (local.get $lo) (local.get $hi)))

;; $w3_sub1(n), $w3_sub2(n), $w3_sub3(n): one sub-step each, along axis 1, 2, 3 (x, y, z) by n
;; half-cells (SPEC_S1 4); each is $w3_sub with its axis.
(func $w3_sub1 (param $n i32) (call $w3_sub (i32.const 1) (local.get $n)))
(func $w3_sub2 (param $n i32) (call $w3_sub (i32.const 2) (local.get $n)))
(func $w3_sub3 (param $n i32) (call $w3_sub (i32.const 3) (local.get $n)))

;; $w3_step: one frame of the walk, five sub-steps, then t3 <- t3 + 1 (SPEC_S1 1, "One frame";
;; SPEC_S1P 1; referee `Walk3::step`; Lean `frame (frameOf t3)`).
;;   cycle3 = 0 (S1): S_1(1) S_2(1) S_3(2) S_2(1) S_1(1), every frame.
;;   cycle3 = 1 (S1P, the beat): the order of the axes by r = t3 mod 3, read before the frame:
;;   r = 0 as above; r = 1: S_2(1) S_3(1) S_1(2) S_3(1) S_2(1); r = 2: S_3(1) S_1(1) S_2(2) S_1(1) S_3(1).
;;   Three frames are one beat; on the beat every axis takes the outer, middle and centre place once.
;; Reads header cycle3 @176 and t3 @128.  Writes CELLS3 and SCRATCH3; bumps t3, stored last.
;; Must not break: r is taken from t3 (the frame's own number), not from a count of frames replayed,
;; so a refine's replay runs each frame in the order it first had (SPEC_S1P 3; plant replay_by_count).
;; Each frame moves every axis two half-cells, one cell: step 1's one cell per frame.
(func $w3_step
  (local $r i32)
  (local.set $r (i32.const 0))
  ;; with the beat on, r = t3 mod 3; with it off, r stays 0
  (if (i32.load offset=176 (i32.const 0))
    (then (local.set $r (i32.wrap_i64 (i64.rem_u (i64.load offset=128 (i32.const 0)) (i64.const 3))))))
  ;; THE TRAVEL, frame r = 0: axes 1 2 3 2 1, sizes 1 1 2 1 1 (Lean frame 0: axes 0 1 2 1 0)
  (if (i32.eq (local.get $r) (i32.const 0))
    (then
      (call $w3_sub1 (i32.const 1))
      (call $w3_sub2 (i32.const 1))
      (call $w3_sub3 (i32.const 2))
      (call $w3_sub2 (i32.const 1))
      (call $w3_sub1 (i32.const 1))))
  ;; THE TRAVEL, frame r = 1: axes 2 3 1 3 2, sizes 1 1 2 1 1 (Lean frame 1: axes 1 2 0 2 1)
  (if (i32.eq (local.get $r) (i32.const 1))
    (then
      (call $w3_sub2 (i32.const 1))
      (call $w3_sub3 (i32.const 1))
      (call $w3_sub1 (i32.const 2))
      (call $w3_sub3 (i32.const 1))
      (call $w3_sub2 (i32.const 1))))
  ;; THE TRAVEL, frame r = 2: axes 3 1 2 1 3, sizes 1 1 2 1 1 (Lean frame 2: axes 2 0 1 0 2)
  (if (i32.eq (local.get $r) (i32.const 2))
    (then
      (call $w3_sub3 (i32.const 1))
      (call $w3_sub1 (i32.const 1))
      (call $w3_sub2 (i32.const 2))
      (call $w3_sub1 (i32.const 1))
      (call $w3_sub3 (i32.const 1))))
  ;; the frame is done: t3 <- t3 + 1
  (i64.store offset=128 (i32.const 0)
    (i64.add (i64.load offset=128 (i32.const 0)) (i64.const 1))))

;; w3_cycle(on) -> i32 (export): switch the beat on (1) or off (0) (SPEC_S1P 1; referee
;; `Kernel3::cycle`). Accepted only before the first frame: t3 = 0, state3 = 0, and on is 0 or 1.
;;   on: 0 (the frame repeated, S1) or 1 (the beat, S1P); any other value is refused.
;; Result: 1 if accepted (cycle3 <- on), 0 if refused (nothing changes).
;; Reads header t3 @128, state3 @136.  Writes cycle3 @176.
;; Must not break: refused after the first frame (plant cycle_after_first_frame, gate Q2; script late).
(func $w3_cycle (export "w3_cycle") (param $on i32) (result i32)
  (if (i32.and
        (i32.and
          (i64.eqz (i64.load offset=128 (i32.const 0)))
          (i32.eqz (i32.load offset=136 (i32.const 0))))
        (i32.lt_u (local.get $on) (i32.const 2)))
    (then
      (i32.store offset=176 (i32.const 0) (local.get $on))   ;; cycle3
      (return (i32.const 1))))
  (i32.const 0))

;; $w3_norm_fine -> f64: norm3, the total of the thing over the lattice, which the walk keeps at one
;; (exactly 1.0 every frame, S1_RESULTS.md J2) (SPEC_S1 1, totals; referee `Walk3::norm`). No unit.
;; Reads CELLS3 and header t3 @128 (through $w3_box).
;; Sum order: ascending site index (z outer, y, x inner) from +0.0, term $w3_rho. It visits only the
;; box (half-width min(2 t3, 32)); the referee sums every site, and each skipped site adds exactly
;; +0.0, which leaves a sum that started at +0.0 and adds only terms >= 0 bit for bit unchanged.
(func $w3_norm_fine (result f64)
;; Visits only the box (half-width min(2 t3, 32)); the skipped sites add exact +0.0.
  (local $sum f64) (local $x i32) (local $y i32) (local $z i32)
  (local $lo i32) (local $hi i32) (local $r i32)
  (local.set $sum (f64.const 0))
  (local.set $r (call $w3_box (i32.const 0)))
  (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
  (local.set $hi (call $w3_hi (local.get $r)))
  ;; three nested loops, each tested at the bottom and run at least once (lo <= hi)
  (local.set $z (local.get $lo))
  (loop $zl
    (local.set $y (local.get $lo))
    (loop $yl
      (local.set $x (local.get $lo))
      (loop $xl
        ;; sum <- sum + rho(site x + 64 (y + 64 z))
        (local.set $sum
          (f64.add (local.get $sum)
            (call $w3_rho
              (i32.add (global.get $CELLS3)
                (i32.shl
                  (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
                          (i32.shl (local.get $z) (i32.const 12)))
                  (i32.const 5))))))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br_if $xl (i32.le_u (local.get $x) (local.get $hi))))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br_if $zl (i32.le_u (local.get $z) (local.get $hi))))
  (local.get $sum))

;; $w3_m2_fine(axis) -> f64: m2_a, the spread along one axis, the sum of (c_a - 32)^2 under the
;; thing's density, in half-cells squared (SPEC_S1 1, totals; referee `Walk3::m2`). Over the frames it
;; tends to 4 V t3^2 (V in cells squared per frame squared, 61_table3; 4 VP t3^2 on the beat).
;;   axis: 0, 1, 2 for x, y, z (counted from 0, unlike $w3_sub's 1, 2, 3).
;; Reads CELLS3 and header t3 @128 (through $w3_box).
;; Term for a site: (f * f) * rho, with f = f64(c_a - 32) exact, c_a the site's coordinate on the
;; axis, its bits (6 axis .. 6 axis + 5) of the index. Sum order: ascending site index over the box
;; (half-width min(2 t3, 32)) from +0.0; skipped sites add exactly +0.0, as in $w3_norm_fine.
;; (An axis outside 0..2 is read as 0.)
;;    For axis 3, 4 or 5 the shift passes the index's top bit, so c_a = 0 and f = -32 on every site.
(func $w3_m2_fine (param $axis i32) (result f64)
  (local $sum f64) (local $p i32) (local $i i32) (local $c i32) (local $f f64)
  (local $x i32) (local $y i32) (local $z i32) (local $lo i32) (local $hi i32) (local $r i32)
  (local.set $sum (f64.const 0))
  (local.set $r (call $w3_box (i32.const 0)))
  (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
  (local.set $hi (call $w3_hi (local.get $r)))
  ;; three nested loops, each tested at the bottom and run at least once (lo <= hi)
  (local.set $z (local.get $lo))
  (loop $zl
   (local.set $y (local.get $lo))
   (loop $yl
    (local.set $x (local.get $lo))
    (loop $again
    (local.set $i
      (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
              (i32.shl (local.get $z) (i32.const 12))))
    (local.set $p (i32.add (global.get $CELLS3) (i32.shl (local.get $i) (i32.const 5))))
    ;; c = the axis's coordinate, read back from the index
    (local.set $c
      (i32.and
        (i32.shr_u (local.get $i) (i32.mul (i32.const 6) (local.get $axis)))
        (i32.const 63)))
    (local.set $f (f64.convert_i32_s (i32.sub (local.get $c) (i32.const 32))))
    ;; sum <- sum + (f f) rho
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.mul (f64.mul (local.get $f) (local.get $f)) (call $w3_rho (local.get $p)))))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br_if $again (i32.le_u (local.get $x) (local.get $hi))))
    (local.set $y (i32.add (local.get $y) (i32.const 1)))
    (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
   (local.set $z (i32.add (local.get $z) (i32.const 1)))
   (br_if $zl (i32.le_u (local.get $z) (local.get $hi))))
  (local.get $sum))

;; $w3_reach_fine -> i32: reach3, the front: the largest |c_a - 32| over the three axes and over all
;; sites holding any value != 0.0, in half-cells (SPEC_S1 1, totals; referee `Walk3::reach`). Step 1
;; says it is never more than 2 t3 half-cells, t3 cells; the mover makes it exactly that (J2, Q3).
;; 0 if no site holds anything.
;; Reads CELLS3 over the box (half-width min(2 t3, 32)) and header t3 @128; the sites outside it are
;; zero. A site counts if any of its four values is != 0.0; f64.ne counts -0.0 as zero, as the
;; referee's != 0.0 does. $far starts at 0 (locals start at zero).
(func $w3_reach_fine (result i32)
  (local $far i32) (local $p i32) (local $i i32) (local $a i32) (local $d i32)
  (local $x i32) (local $y i32) (local $z i32) (local $lo i32) (local $hi i32) (local $r i32)
  (local.set $r (call $w3_box (i32.const 0)))
  (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
  (local.set $hi (call $w3_hi (local.get $r)))
  ;; three nested loops, each tested at the bottom and run at least once (lo <= hi)
  (local.set $z (local.get $lo))
  (loop $zl
   (local.set $y (local.get $lo))
   (loop $yl
    (local.set $x (local.get $lo))
    (loop $again
    (local.set $i
      (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
              (i32.shl (local.get $z) (i32.const 12))))
    (local.set $p (i32.add (global.get $CELLS3) (i32.shl (local.get $i) (i32.const 5))))
    (if (i32.or
          (i32.or
            (f64.ne (f64.load offset=0 (local.get $p)) (f64.const 0))
            (f64.ne (f64.load offset=8 (local.get $p)) (f64.const 0)))
          (i32.or
            (f64.ne (f64.load offset=16 (local.get $p)) (f64.const 0))
            (f64.ne (f64.load offset=24 (local.get $p)) (f64.const 0))))
      (then
        ;; for axis a = 0, 1, 2: d = |c_a - 32|; far <- max(far, d). Tested at the bottom; runs three times.
        (local.set $a (i32.const 0))
        (loop $axes
          (local.set $d
            (i32.sub
              (i32.and
                (i32.shr_u (local.get $i) (i32.mul (i32.const 6) (local.get $a)))
                (i32.const 63))
              (i32.const 32)))
          (if (i32.lt_s (local.get $d) (i32.const 0))
            (then (local.set $d (i32.sub (i32.const 0) (local.get $d)))))
          (if (i32.gt_s (local.get $d) (local.get $far))
            (then (local.set $far (local.get $d))))
          (local.set $a (i32.add (local.get $a) (i32.const 1)))
          (br_if $axes (i32.lt_u (local.get $a) (i32.const 3))))))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br_if $again (i32.le_u (local.get $x) (local.get $hi))))
    (local.set $y (i32.add (local.get $y) (i32.const 1)))
    (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
   (local.set $z (i32.add (local.get $z) (i32.const 1)))
   (br_if $zl (i32.le_u (local.get $z) (local.get $hi))))
  (local.get $far))

;; w3_cells_digest -> i64 (export): FNV-1a 64 (SPEC.md 7) over the 8388608 bytes of CELLS3, the
;; whole region byte by byte, not only the box (SPEC_S1 4; referee `Kernel3::cells_digest` over
;; `Walk3::cells_bytes`). The digest is of the f64 bits, little-endian, in site order.
;; Result: h, from the offset basis; for each byte h <- (h xor byte) * prime, i64 wrapping.
;; Reads CELLS3.  Writes nothing.
(func $w3_cells_digest (export "w3_cells_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $CELLS3))
  (local.set $end (i32.add (global.get $CELLS3) (i32.const 8388608)))
  ;; one pass folds one byte; tested at the top
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (local.get $p)))
          (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $again)))
  (local.get $h))
