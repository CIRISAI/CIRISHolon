;; =====================================================================================================
;; 40_solve.wat -- tier S8a, the solve for the pressure, of calls 6 and 7.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Water keeps its volume when as much flows into each of its cells as out of it, and a pressure in every cell sees
;;   to that. This fragment finds all these pressures together. It starts from a guess, sees what is still wrong in
;;   each cell, changes all the pressures at once to mend that, and goes round again until little is wrong, its rounds
;;   are used up, or a further change would hardly move any water. In call 6 the things and the ice in the water give
;;   way too when they are pressed, and every round counts that. Call 7 leaves them out.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): one equation for the pressure holds the water, the things and the ice
;;   together, and a second one of its kind keeps the volume of the water. Both are solved here. The gate P3 holds the
;;   bits and the rounds that each took, and P4 what the two calls changed. The scripts shut.1 and shut.2 hold the
;;   world in which one step of the second solve once had no end.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, calls 6 and 7 and "When a solve stops"; B1, a sum over the cells of water.
;; REFEREE. holon-splash-ref/src/flow.rs, `Splash::solve`, `Splash::times`, `Splash::dot4`, `through`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: r, what is left of the right side; s, the way that the answer goes; q, the table times s; the answer at
;;   $x, which is p for call 6 and e for call 7; res, the sum of the squares in r when it last looked; of a mover with
;;   a covered face its push and its turning, and then the speed and the spin that they give it (bytes 256 and 272).
;;   Reads: blocks, nblocks, cells, nx, sz; dg, ax, ay, az, the table of call 5, and di, one over its diagonal with
;;   the give of the movers counted in; ji, jv, njv, the covered faces; of a mover one over its mass (28), one over
;;   its inertia (112), and the speed and the spin that stand at $at.
;;   Working room: none of 0x1d000 to 0x24000. No pin holds r, s and q. z has its place in the map and is the
;;   referee's: here r times di is made where it is needed and never stored. The water's cells lie in blocks of four
;;   side by side whose first is a multiple of four, so one v128 holds a block. An index $i is a cell's number times
;;   four, the same for every array of f32. The list of blocks starts at 0x64000 and ends at $end.
;;
;; CALLS.     $mover, $scale3, $xyz, $tab (10_sums.wat).
;; CALLED BY. 41_press.wat: $solve_give, $solve, $solve_gather, $solve_who; 42_volume.wat: $solve.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (four_sums, give_sign, no_guard, old_rest).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   A sum over the water is four sums, one a lane, over the blocks in the order of their list. Then lanes 0 and 1 are
;;   added, lanes 2 and 3, and the two. The table times s begins with the cell itself and takes off the six beside it
;;   one by one: x under, x over, y under, y over, z under, z over. The covered faces go in the order of their list,
;;   and what the movers give comes into q when the whole table is done.
;;   s is 0 in every cell before a solve and after it, for the table reads it beside the water too. Without $warm the
;;   answer at $x is 0 before the solve begins: it is not cleared here.
;;   A covered face names cell 0 on a side without water. s and the answer are read there and stay 0. What r and q
;;   gather there nobody reads.
;;   The answer's move waits for the next round or for the end. The pass that makes it then puts the next s in place.
;;   A way that is turned down moves nothing. The solve goes on only where r z is over 0 and s q over its bar. A NaN
;;   is over nothing, so it ends the solve too. res is stored before either is asked.
;;   Where no cell holds water $solve leaves at once. Its helpers go round once before they look, so they are called
;;   only where their list holds something: $solve_who and $solve_gather alone bear an empty one.
;;
;; CONSTANTS. 0.1, a share: over the square of the most rounds it is the least give of a way against what the diagonal
;;   alone would give. -1: the sign with which q takes the movers' give, so that it gains below a covered face and
;;   loses above.
;; =====================================================================================================

;; the four lanes of a sum of products, in the referee's order
(func $solve_add (param $v v128) (result f32)
  (f32.add (f32.add (f32x4.extract_lane 0 (local.get $v)) (f32x4.extract_lane 1 (local.get $v))) (f32.add (f32x4.extract_lane 2 (local.get $v)) (f32x4.extract_lane 3 (local.get $v)))))

;; q = the table times s. Gives the sum of the products s q
(func $solve_times (param $end i32) (result f32)
  (local $t i32) (local $i i32) (local $j i32) (local $nx i32) (local $sz i32) (local $s v128) (local $v v128) (local $sum v128)
  (local.set $t (i32.const 0x64000)) (local.set $nx (i32.shl (i32.load (i32.const 0x450)) (i32.const 2))) (local.set $sz (i32.shl (i32.load (i32.const 0x45c)) (i32.const 2)))
  (loop $block
    (local.set $i (i32.shl (i32.load (local.get $t)) (i32.const 2))) (local.set $s (v128.load offset=0x21970c0 (local.get $i)))
    ;; the cell itself, then its neighbours: x under and over, y under and over, z under and over
    (local.set $v (f32x4.sub (f32x4.sub (f32x4.mul (v128.load offset=0x1d16940 (local.get $i)) (local.get $s))
        (f32x4.mul (v128.load offset=0x1ad6580 (local.get $i)) (v128.load offset=0x21970bc (local.get $i))))
      (f32x4.mul (v128.load offset=0x1ad6584 (local.get $i)) (v128.load offset=0x21970c4 (local.get $i)))))
    (local.set $j (i32.add (local.get $i) (local.get $nx)))
    (local.set $v (f32x4.sub (f32x4.sub (local.get $v)
        (f32x4.mul (v128.load offset=0x1b966c0 (local.get $i)) (v128.load offset=0x21970c0 (i32.sub (local.get $i) (local.get $nx)))))
      (f32x4.mul (v128.load offset=0x1b966c0 (local.get $j)) (v128.load offset=0x21970c0 (local.get $j)))))
    (local.set $j (i32.add (local.get $i) (local.get $sz)))
    (local.set $v (f32x4.sub (f32x4.sub (local.get $v)
        (f32x4.mul (v128.load offset=0x1c56800 (local.get $i)) (v128.load offset=0x21970c0 (i32.sub (local.get $i) (local.get $sz)))))
      (f32x4.mul (v128.load offset=0x1c56800 (local.get $j)) (v128.load offset=0x21970c0 (local.get $j)))))
    (v128.store offset=0x2257200 (local.get $i) (local.get $v)) (local.set $sum (f32x4.add (local.get $sum) (f32x4.mul (local.get $s) (local.get $v))))
    (br_if $block (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 4))) (local.get $end))))
  (call $solve_add (local.get $sum)))

;; the products s q once more, when the things have changed q
(func $solve_dot (param $end i32) (result f32) (local $t i32) (local $i i32) (local $sum v128)
  (local.set $t (i32.const 0x64000))
  (loop $block
    (local.set $i (i32.shl (i32.load (local.get $t)) (i32.const 2)))
    (local.set $sum (f32x4.add (local.get $sum) (f32x4.mul (v128.load offset=0x21970c0 (local.get $i)) (v128.load offset=0x2257200 (local.get $i)))))
    (br_if $block (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 4))) (local.get $end))))
  (call $solve_add (local.get $sum)))

;; the start of s: the answer at $x that is there already
(func $solve_warm (param $x i32) (param $end i32) (local $t i32) (local $i i32)
  (local.set $t (i32.const 0x64000))
  (loop $block
    (local.set $i (i32.shl (i32.load (local.get $t)) (i32.const 2))) (v128.store offset=0x21970c0 (local.get $i) (v128.load (i32.add (local.get $x) (local.get $i))))
    (br_if $block (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 4))) (local.get $end)))))

;; What is left of the right side, and the first way s = z = r over the diagonal: from the answer at $x (q is the table times it),
;; or from nothing. Gives the sums r z and r r
(func $solve_first (param $end i32) (param $warm i32) (result v128)
  (local $t i32) (local $i i32) (local $r v128) (local $z v128) (local $rz v128) (local $rr v128)
  (local.set $t (i32.const 0x64000))
  (loop $block
    (local.set $i (i32.shl (i32.load (local.get $t)) (i32.const 2))) (local.set $r (v128.load offset=0x2016e40 (local.get $i)))
    (if (local.get $warm) (then (v128.store offset=0x2016e40 (local.get $i) (local.tee $r (f32x4.sub (local.get $r) (v128.load offset=0x2257200 (local.get $i)))))))
    (v128.store offset=0x21970c0 (local.get $i) (local.tee $z (f32x4.mul (local.get $r) (v128.load offset=0x1dd6a80 (local.get $i)))))
    (local.set $rz (f32x4.add (local.get $rz) (f32x4.mul (local.get $r) (local.get $z)))) (local.set $rr (f32x4.add (local.get $rr) (f32x4.mul (local.get $r) (local.get $r))))
    (br_if $block (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 4))) (local.get $end))))
  (f32x4.replace_lane 1 (f32x4.splat (call $solve_add (local.get $rz))) (call $solve_add (local.get $rr))))

;; r loses $a q. Gives the sums r z and r r
(func $solve_less (param $a f32) (param $end i32) (result v128)
  (local $t i32) (local $i i32) (local $k v128) (local $r v128) (local $rz v128) (local $rr v128)
  (local.set $t (i32.const 0x64000)) (local.set $k (f32x4.splat (local.get $a)))
  (loop $block
    (local.set $i (i32.shl (i32.load (local.get $t)) (i32.const 2)))
    (v128.store offset=0x2016e40 (local.get $i) (local.tee $r (f32x4.sub (v128.load offset=0x2016e40 (local.get $i)) (f32x4.mul (local.get $k) (v128.load offset=0x2257200 (local.get $i))))))
    (local.set $rz (f32x4.add (local.get $rz) (f32x4.mul (local.get $r) (f32x4.mul (local.get $r) (v128.load offset=0x1dd6a80 (local.get $i))))))
    (local.set $rr (f32x4.add (local.get $rr) (f32x4.mul (local.get $r) (local.get $r))))
    (br_if $block (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 4))) (local.get $end))))
  (f32x4.replace_lane 1 (f32x4.splat (call $solve_add (local.get $rz))) (call $solve_add (local.get $rr))))

;; the answer at $x gains $a s, and the next way is s = z + $g s
(func $solve_next (param $x i32) (param $a f32) (param $g f32) (param $end i32)
  (local $t i32) (local $i i32) (local $j i32) (local $ka v128) (local $kg v128) (local $s v128)
  (local.set $t (i32.const 0x64000)) (local.set $ka (f32x4.splat (local.get $a))) (local.set $kg (f32x4.splat (local.get $g)))
  (loop $block
    (local.set $i (i32.shl (i32.load (local.get $t)) (i32.const 2))) (local.set $s (v128.load offset=0x21970c0 (local.get $i))) (local.set $j (i32.add (local.get $x) (local.get $i)))
    (v128.store (local.get $j) (f32x4.add (v128.load (local.get $j)) (f32x4.mul (local.get $ka) (local.get $s))))
    (v128.store offset=0x21970c0 (local.get $i) (f32x4.add (f32x4.mul (v128.load offset=0x2016e40 (local.get $i)) (v128.load offset=0x1dd6a80 (local.get $i))) (f32x4.mul (local.get $kg) (local.get $s))))
    (br_if $block (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 4))) (local.get $end)))))

;; s is left at nothing. If a move is owed, the answer gains $a s first
(func $solve_last (param $x i32) (param $a f32) (param $owed i32) (param $end i32) (local $t i32) (local $i i32) (local $j i32) (local $ka v128)
  (local.set $t (i32.const 0x64000)) (local.set $ka (f32x4.splat (local.get $a)))
  (loop $block
    (local.set $i (i32.shl (i32.load (local.get $t)) (i32.const 2)))
    (if (local.get $owed) (then (local.set $j (i32.add (local.get $x) (local.get $i))) (v128.store (local.get $j) (f32x4.add (v128.load (local.get $j)) (f32x4.mul (local.get $ka) (v128.load offset=0x21970c0 (local.get $i)))))))
    (v128.store offset=0x21970c0 (local.get $i) (v128.const i64x2 0 0))
    (br_if $block (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 4))) (local.get $end)))))

;; ---- the things and the ice: the covered faces, one after another in order
;; which movers have a covered face: a bit for each
(func $solve_who (result i64) (local $f i32) (local $end i32) (local $who i64)
  (local.set $f (i32.const 0x94000)) (local.set $end (i32.add (local.get $f) (i32.shl (i32.load (i32.const 0x40c)) (i32.const 4))))
  (block $done (loop $face (br_if $done (i32.ge_u (local.get $f) (local.get $end)))
    (local.set $who (i64.or (local.get $who) (i64.shl (i64.const 1) (i64.load32_u offset=8 (local.get $f))))) (local.set $f (i32.add (local.get $f) (i32.const 16))) (br $face)))
  (local.get $who))
;; the push and the turning that the pressure at $x gives each of them, gathered in its record
(func $solve_gather (param $x i32) (param $who i64)
  (local $f i32) (local $a i32) (local $end i32) (local $b i32) (local $is i32) (local $m i32) (local $p v128) (local $t v128) (local $g v128)
  (if (i64.eqz (local.get $who)) (then (return)))
  (loop $one
    (local.set $m (call $mover (i32.wrap_i64 (i64.ctz (local.get $who))))) (v128.store offset=256 (local.get $m) (v128.const i64x2 0 0)) (v128.store offset=272 (local.get $m) (v128.const i64x2 0 0))
    (br_if $one (i32.eqz (i64.eqz (local.tee $who (i64.and (local.get $who) (i64.sub (local.get $who) (i64.const 1))))))))
  (local.set $f (i32.const 0x94000)) (local.set $a (i32.const 0x114000)) (local.set $end (i32.add (local.get $f) (i32.shl (i32.load (i32.const 0x40c)) (i32.const 4))))
  (local.set $is (i32.load offset=8 (local.get $f))) (local.set $m (call $mover (local.get $is)))
  (loop $face
    (if (i32.ne (local.tee $b (i32.load offset=8 (local.get $f))) (local.get $is)) (then
      (v128.store offset=256 (local.get $m) (local.get $p)) (v128.store offset=272 (local.get $m) (local.get $t)) (local.set $is (local.get $b)) (local.set $m (call $mover (local.get $b)))
      (local.set $p (v128.load offset=256 (local.get $m))) (local.set $t (v128.load offset=272 (local.get $m)))))
    ;; the pressure below the face less that above it
    (local.set $g (f32x4.splat (f32.sub (f32.load (i32.add (local.get $x) (i32.shl (i32.load offset=4 (local.get $f)) (i32.const 2)))) (f32.load (i32.add (local.get $x) (i32.shl (i32.load (local.get $f)) (i32.const 2)))))))
    (local.set $p (f32x4.add (local.get $p) (f32x4.mul (v128.load (local.get $a)) (local.get $g)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (v128.load offset=16 (local.get $a)) (local.get $g))))
    (local.set $a (i32.add (local.get $a) (i32.const 32))) (br_if $face (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 16))) (local.get $end))))
  (v128.store offset=256 (local.get $m) (local.get $p)) (v128.store offset=272 (local.get $m) (local.get $t)))
;; the push and the turning become the speed and the spin they give
(func $solve_speed (param $who i64) (local $m i32)
  (loop $one
    (local.set $m (call $mover (i32.wrap_i64 (i64.ctz (local.get $who)))))
    (v128.store offset=256 (local.get $m) (call $scale3 (v128.load offset=256 (local.get $m)) (f32.load offset=28 (local.get $m))))
    (v128.store offset=272 (local.get $m) (call $xyz (call $tab (i32.add (local.get $m) (i32.const 112)) (v128.load offset=272 (local.get $m)))))
    (br_if $one (i32.eqz (i64.eqz (local.tee $who (i64.and (local.get $who) (i64.sub (local.get $who) (i64.const 1)))))))))
;; What goes through each face with the speed and the spin that stand at $at of its mover's record, $sign times: the array at $to
;; loses it below the face and gains it above. Where there is no water the cell is 0, which nobody reads
(func $solve_give (param $to i32) (param $at i32) (param $sign f32)
  (local $f i32) (local $a i32) (local $end i32) (local $b i32) (local $is i32) (local $c i32) (local $v v128) (local $w v128) (local $g v128) (local $q f32)
  (local.set $f (i32.const 0x94000)) (local.set $a (i32.const 0x114000)) (local.set $end (i32.add (local.get $f) (i32.shl (i32.load (i32.const 0x40c)) (i32.const 4)))) (local.set $is (i32.const -1))
  (loop $face
    (if (i32.ne (local.tee $b (i32.load offset=8 (local.get $f))) (local.get $is)) (then
      (local.set $is (local.get $b)) (local.set $b (i32.add (call $mover (local.get $b)) (local.get $at))) (local.set $v (v128.load (local.get $b))) (local.set $w (v128.load offset=16 (local.get $b)))))
    (local.set $g (f32x4.add (f32x4.mul (v128.load (local.get $a)) (local.get $v)) (f32x4.mul (v128.load offset=16 (local.get $a)) (local.get $w))))
    (local.set $q (f32.mul (f32.add (f32.add (f32x4.extract_lane 0 (local.get $g)) (f32x4.extract_lane 1 (local.get $g))) (f32x4.extract_lane 2 (local.get $g))) (local.get $sign)))
    (local.set $c (i32.add (local.get $to) (i32.shl (i32.load offset=4 (local.get $f)) (i32.const 2)))) (f32.store (local.get $c) (f32.sub (f32.load (local.get $c)) (local.get $q)))
    (local.set $c (i32.add (local.get $to) (i32.shl (i32.load (local.get $f)) (i32.const 2)))) (f32.store (local.get $c) (f32.add (f32.load (local.get $c)) (local.get $q)))
    (local.set $a (i32.add (local.get $a) (i32.const 32))) (br_if $face (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 16))) (local.get $end)))))
;; q gains the give of the things: s pushes them, and the speed they get goes through their faces
(func $solve_things (param $who i64)
  (call $solve_gather (i32.const 0x21970c0) (local.get $who)) (call $solve_speed (local.get $who)) (call $solve_give (i32.const 0x2257200) (i32.const 256) (f32.const -1)))

;; Conjugate gradients (Hestenes and Stiefel) with the diagonal taken out. The right side is in r, the answer goes to the array at
;; $x. No more than $max rounds; it stops where the mean square of what is left falls to $tol squared. $movers: the things and
;; the ice give way. $warm: it starts from the answer that is there; if not, there must be nothing at $x. Gives the rounds it took;
;; res has what was left when it last looked. The answer's own move waits for the next round, or for the end, and s is made in the
;; same pass.
;; It stops too where the table gives s less than a tenth over the square of $max of what the diagonal alone would give: so many
;; rounds cannot settle so soft a direction, and in water shut in on all sides the step along it has no end. sd is the
;; diagonal's share of s by its own rule: that of z, and g squared of the last one's. And it stops where the sum of r times z is
;; not over 0, as a number that is none is not.
(func $solve (param $x i32) (param $max i32) (param $tol f32) (param $movers i32) (param $warm i32) (result i32)
  (local $end i32) (local $it i32) (local $owed i32) (local $who i64) (local $v v128) (local $lim f32) (local $rz f32) (local $rr f32) (local $sq f32) (local $a f32) (local $g f32) (local $sd f32) (local $least f32)
  ;; no water: nothing is left before it begins
  (local.set $end (i32.add (i32.const 0x64000) (i32.shl (i32.load (i32.const 0x408)) (i32.const 2))))
  (if (i32.eq (local.get $end) (i32.const 0x64000)) (then (if (i32.gt_s (local.get $max) (i32.const 0)) (then (f32.store (i32.const 0x438) (f32.const 0)))) (return (i32.const 0))))
  (if (local.get $movers) (then (local.set $who (call $solve_who))))
  (if (local.get $warm) (then
    (call $solve_warm (local.get $x) (local.get $end)) (drop (call $solve_times (local.get $end)))
    (if (i32.eqz (i64.eqz (local.get $who))) (then (call $solve_things (local.get $who))))))
  (local.set $v (call $solve_first (local.get $end) (local.get $warm))) (local.set $rz (f32x4.extract_lane 0 (local.get $v))) (local.set $rr (f32x4.extract_lane 1 (local.get $v)))
  (local.set $sd (local.get $rz)) (local.set $least (f32.div (f32.const 0.1) (f32.convert_i32_s (i32.mul (local.get $max) (local.get $max)))))
  (local.set $lim (f32.mul (f32.mul (local.get $tol) (local.get $tol)) (f32.convert_i32_s (i32.load (i32.const 0x42c)))))
  (block $done (loop $round
    (br_if $done (i32.ge_s (local.get $it) (local.get $max))) (f32.store (i32.const 0x438) (local.get $rr))
    (br_if $done (f32.le (local.get $rr) (local.get $lim))) (br_if $done (i32.eqz (f32.gt (local.get $rz) (f32.const 0))))
    (if (local.get $owed) (then (call $solve_next (local.get $x) (local.get $a) (local.get $g) (local.get $end)) (local.set $owed (i32.const 0))))
    (local.set $sq (call $solve_times (local.get $end)))
    (if (i32.eqz (i64.eqz (local.get $who))) (then (call $solve_things (local.get $who)) (local.set $sq (call $solve_dot (local.get $end)))))
    (br_if $done (i32.eqz (f32.gt (local.get $sq) (f32.mul (local.get $least) (local.get $sd))))) (local.set $a (f32.div (local.get $rz) (local.get $sq)))
    (local.set $v (call $solve_less (local.get $a) (local.get $end))) (local.set $g (f32.div (f32x4.extract_lane 0 (local.get $v)) (local.get $rz)))
    (local.set $rz (f32x4.extract_lane 0 (local.get $v))) (local.set $rr (f32x4.extract_lane 1 (local.get $v)))
    (local.set $sd (f32.add (local.get $rz) (f32.mul (f32.mul (local.get $g) (local.get $g)) (local.get $sd))))
    (local.set $owed (i32.const 1)) (local.set $it (i32.add (local.get $it) (i32.const 1))) (br $round)))
  (call $solve_last (local.get $x) (local.get $a) (local.get $owed) (local.get $end)) (local.get $it))
