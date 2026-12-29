;; =====================================================================================================
;; 42_volume.wat -- tier S8a, call 7, the solve that keeps the volume of the water.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Parcels drift as they go, so in time some cells hold too many of them and others too few. This call finds a
;;   pressure of its own, and from it how far the water has to go at each face, away from where it is crowded and into
;;   the gaps. Calls 8 and 10 take the parcels that little way: their places change by it, and their speeds do not. At
;;   the open surface it mends crowding only, for a cell there is often half empty.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): water keeps its volume, and the pressure of call 6 sees to speeds
;;   alone. The gate P3 holds its bits and the rounds it took, and P4 what it changed.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 7 and "When a solve stops"; laws 3 and 4 of B3.
;; REFEREE. holon-splash-ref/src/flow.rs, `Splash::volume`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: r, the right side; e, the pressure of this solve, which is 0 again when the call ends; du0 to du2, how
;;   far the water goes at each face in this step, in cells; itv, the rounds; res, which is put back to what call 6
;;   left there. The solve writes s and q.
;;   Reads: cc, whose first number is the volume that the parcels have in a cell and whose third is the room open to
;;   it; ty; kx, ky, kz, the give of each face; rows, nrows, blocks, nblocks; nx, sz; laws 3 and 4.
;;   Working room: none of 0x1d000 to 0x24000.
;;   The arrays of the three axes lie 0xc0140 bytes apart: axis $n adds $n times that to the index.
;;
;; CALLS.     $solve (40_solve.wat).
;; CALLED BY. 99_calls.wat: $c_volume.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (error_of_the_volume, open_air).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   e is 0 in every cell before the solve and after the call. The solve starts from nothing and does not clear it,
;;   and a face at the edge of the water reads it in a cell without water.
;;   The right side is volume less room. It is held from below first, at half a cell under in the deep and at 0 beside
;;   open air, and then from above, at half a cell over. Law 4 is multiplied in last. Open air is a neighbour of kind
;;   0: a solid one is not, and all six count. A cell without water asks for nothing.
;;   The movers are not in this solve. res says what the pressure's own solve left, and not what this one did.
;;   A face without a give moves nothing. At the others the way is held from below first and then from above.
;;
;; CONSTANTS. 0.5: the most that a cell asks, over or under its room, before law 4 takes its share, in cells of
;;   volume. 0.002: the spread at which the solve stops, the root of the mean square over the cells of water, in cells
;;   of volume. 0.25: the farthest that the water goes at a face in one step, in cells.
;; =====================================================================================================

;; the right side: a share of the volume that a cell of water has over its room, or under it where no open air is beside it
(func $volume_side
  (local $t i32) (local $end i32) (local $c i32) (local $i i32) (local $nx i32) (local $sz i32) (local $a v128) (local $b v128) (local $ty v128) (local $gain v128)
  (local.set $t (i32.const 0x64000)) (local.set $end (i32.add (local.get $t) (i32.shl (i32.load (i32.const 0x408)) (i32.const 2)))) (local.set $nx (i32.load (i32.const 0x450))) (local.set $sz (i32.load (i32.const 0x45c)))
  (local.set $gain (f32x4.splat (f32.load (i32.const 0x4d0))))
  (block $done (loop $block (br_if $done (i32.ge_u (local.get $t) (local.get $end)))
    (local.set $c (i32.load (local.get $t))) (local.set $i (i32.shl (local.get $c) (i32.const 4)))
    ;; four middles of volume, mass, room, ice: the first numbers of each less the third
    (local.set $a (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x0bd5680 (local.get $i)) (v128.load offset=0x0bd5690 (local.get $i))))
    (local.set $b (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x0bd56a0 (local.get $i)) (v128.load offset=0x0bd56b0 (local.get $i))))
    (local.set $a (f32x4.sub (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b)) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b))))
    ;; deep: none of the six beside it is open air (0)
    (local.set $ty (i8x16.min_u (i8x16.min_u
        (i8x16.min_u (v128.load32_zero offset=0x0ae517f (local.get $c)) (v128.load32_zero offset=0x0ae5181 (local.get $c)))
        (i8x16.min_u (v128.load32_zero offset=0x0ae5180 (i32.sub (local.get $c) (local.get $nx))) (v128.load32_zero offset=0x0ae5180 (i32.add (local.get $c) (local.get $nx)))))
      (i8x16.min_u (v128.load32_zero offset=0x0ae5180 (i32.sub (local.get $c) (local.get $sz))) (v128.load32_zero offset=0x0ae5180 (i32.add (local.get $c) (local.get $sz))))))
    (local.set $b (v128.andnot (v128.const f32x4 -0.5 -0.5 -0.5 -0.5) (i32x4.eq (i32x4.extend_low_i16x8_u (i16x8.extend_low_i8x16_u (local.get $ty))) (v128.const i32x4 0 0 0 0))))
    (v128.store offset=0x2016e40 (i32.shl (local.get $c) (i32.const 2)) (v128.and
      (f32x4.mul (local.get $gain) (f32x4.pmin (f32x4.pmax (local.get $a) (local.get $b)) (v128.const f32x4 0.5 0.5 0.5 0.5)))
      (i32x4.eq (i32x4.extend_low_i16x8_u (v128.load8x8_u offset=0x0ae5180 (local.get $c))) (v128.const i32x4 1 1 1 1))))
    (local.set $t (i32.add (local.get $t) (i32.const 4))) (br $block))))

;; one axis: how far the water goes at each face in this step, in cells. $st: from a cell to the one below it on this axis
(func $volume_move (param $n i32) (param $st i32)
  (local $q i32) (local $last i32) (local $i i32) (local $k i32) (local $end i32) (local $a v128)
  (local.set $q (i32.const 0x44000)) (local.set $last (i32.add (local.get $q) (i32.shl (i32.load (i32.const 0x404)) (i32.const 3)))) (local.set $st (i32.shl (local.get $st) (i32.const 2)))
  (block $done (loop $row (br_if $done (i32.ge_u (local.get $q) (local.get $last)))
    (local.set $i (i32.shl (i32.load (local.get $q)) (i32.const 2))) (local.set $end (i32.shl (i32.load offset=4 (local.get $q)) (i32.const 2))) (local.set $k (i32.add (local.get $i) (i32.mul (local.get $n) (i32.const 0xc0140))))
    (loop $four
      (local.set $a (v128.load offset=0x18961c0 (local.get $k)))
      (v128.store offset=0x29d7e80 (local.get $k) (v128.and (f32x4.gt (local.get $a) (v128.const f32x4 0 0 0 0))
        (f32x4.pmin (f32x4.pmax (f32x4.mul (local.get $a) (f32x4.sub (v128.load offset=0x1f56d00 (i32.sub (local.get $i) (local.get $st))) (v128.load offset=0x1f56d00 (local.get $i))))
          (v128.const f32x4 -0.25 -0.25 -0.25 -0.25)) (v128.const f32x4 0.25 0.25 0.25 0.25))))
      (local.set $k (i32.add (local.get $k) (i32.const 16))) (br_if $four (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $end))))
    (local.set $q (i32.add (local.get $q) (i32.const 8))) (br $row))))

;; call 7: the right side; the solve in e, from nothing, without the movers and with res kept; how far the water goes
;; at the faces of each axis; and e back to nothing
(func $c_volume (local $res f32) (local $t i32) (local $end i32)
  (call $volume_side)
  ;; what was left of the pressure's own solve is kept
  (local.set $res (f32.load (i32.const 0x438))) (i32.store (i32.const 0x434) (call $solve (i32.const 0x1f56d00) (i32.trunc_sat_f32_s (f32.load (i32.const 0x4cc))) (f32.const 0.002) (i32.const 0) (i32.const 0))) (f32.store (i32.const 0x438) (local.get $res))
  (call $volume_move (i32.const 0) (i32.const 1)) (call $volume_move (i32.const 1) (i32.load (i32.const 0x450))) (call $volume_move (i32.const 2) (i32.load (i32.const 0x45c)))
  ;; e is left at nothing
  (local.set $t (i32.const 0x64000)) (local.set $end (i32.add (local.get $t) (i32.shl (i32.load (i32.const 0x408)) (i32.const 2))))
  (block $done (loop $block (br_if $done (i32.ge_u (local.get $t) (local.get $end)))
    (v128.store offset=0x1f56d00 (i32.shl (i32.load (local.get $t)) (i32.const 2)) (v128.const i64x2 0 0)) (local.set $t (i32.add (local.get $t) (i32.const 4))) (br $block))))
