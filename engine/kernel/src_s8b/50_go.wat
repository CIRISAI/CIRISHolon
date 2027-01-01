;; =====================================================================================================
;; 50_go.wat -- tier S8a, call 11, things and ice go on and turn.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Things and pieces of ice go on for one step with the speed that they have, and turn with their spin. The parcels
;;   of a piece go with it, each on its own arm from the middle, so the piece keeps its shape. A thing that is frozen
;;   into a piece goes and turns with it.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): the calls before this one give things and ice their speed and their
;;   spin, and here these become new places. The gate P3 holds its bits and P4 what it changed.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 11; B1 (the order of a sum, `cl`), B4 (the record of a mover).
;; REFEREE. holon-splash-ref/src/body.rs, `Splash::go` and `turned`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: in mv, of every thing and piece that is there, the place (0), this step's turn as rows (304), the new
;;   place (352) and this step's turn (368), of a thing also its turn (48) and through $turn its rows (64), one over
;;   its mass (28) and one over its inertia (112), and, if it is frozen in, its speed (16) and spin (32); px and pv of
;;   the parcels of pieces, whose last lanes stay.
;;   Reads: n, nice, nx, ny, nz, px, pv, pk, pl, mv.
;;   Working room, 0x1d000 to 0x1f000, 128 bytes a mover, laid out only where there is a piece of ice: 0, 16, 32 this
;;   step's turn as columns, 48 the place, 64 the speed, 80 the spin with its lanes moved on by one, 96 by two, 112
;;   the new place.
;;
;; CALLS.     $dot3, $rows_of, $xyz, $mover, $out3, $cross3, $turn (10_sums.wat).
;; CALLED BY. 99_calls.wat: $c_go.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (turn_lanes, go_last_parcel).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The order: this step's turn and the new place of all, then the parcels, then the things, and last the places of
;;   the pieces. Every arm is measured from the piece's old place, so that place is written over last.
;;   An arm is turned by columns, the first two added before the third, which is how the referee sums a row.
;;   A parcel's speed is its piece's and the spin crosswise with its arm after the turn.
;;   The last lanes stay: a parcel's air and how full its place is, a mover's radius and its mass.
;;   The new turn is this step's turn times the old one, each of its four numbers summed in the referee's order, then
;;   brought back to length one. A thing in ice takes its piece's turn of this step and none of its own.
;;   Behind the last parcel pk and pl hold what lay there before, so the last look is cut off at n.
;;   A parcel is held 2.01 cells inside every side, an open one too: call 10 of the next step takes it out there.
;;
;; CONSTANTS. 0.5: a turn is made from half its angle. 2.01 cells: the margin of two cells and a hundredth more. 1:
;;   the length of a turn.
;; =====================================================================================================

;; call 11, a step of $dt seconds: where each thing and each piece comes to and how it turns; then the parcels of the
;; ice, then the things, and last the places of the pieces, since every arm is measured from the old ones
(func $c_go (param $dt f32)
  (local $m i32) (local $o i32) (local $t i32) (local $i i32) (local $n i32) (local $k i32) (local $q i32) (local $l f32)
  (local $w v128) (local $e v128) (local $x v128) (local $v v128) (local $a v128) (local $b v128) (local $lo v128) (local $hi v128) (local $two v128) (local $none v128)
  ;; this step's turn of all that moves, and where its middle comes to
  (local.set $a (f32x4.splat (f32.mul (f32.const 0.5) (local.get $dt)))) (local.set $b (f32x4.splat (local.get $dt))) (local.set $m (i32.const 0x8180))
  (loop $movers
    (if (i32.load offset=224 (local.get $m)) (then
      (local.set $w (f32x4.mul (v128.load offset=32 (local.get $m)) (local.get $a)))
      (local.set $l (f32.div (f32.const 1) (f32.sqrt (f32.add (f32.const 1) (call $dot3 (local.get $w) (local.get $w))))))
      (local.set $w (f32x4.mul (local.get $w) (f32x4.splat (local.get $l))))
      (local.set $w (f32x4.replace_lane 0 (i8x16.shuffle 0 1 2 3 0 1 2 3 4 5 6 7 8 9 10 11 (local.get $w) (local.get $w)) (local.get $l)))
      (v128.store offset=368 (local.get $m) (local.get $w)) (call $rows_of (i32.add (local.get $m) (i32.const 304)) (local.get $w))
      (v128.store offset=352 (local.get $m) (call $xyz (f32x4.add (v128.load (local.get $m)) (f32x4.mul (v128.load offset=16 (local.get $m)) (local.get $b)))))))
    (br_if $movers (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xe000))))
  (if (i32.gt_s (i32.load (i32.const 0x420)) (i32.const 0)) (then
    ;; what a parcel of a piece asks of its mover, laid out so that three lanes go at once
    (local.set $m (i32.const 0x8000)) (local.set $t (i32.const 0x1d000))
    (loop $table
      (local.set $a (v128.load offset=304 (local.get $m))) (local.set $b (v128.load offset=320 (local.get $m))) (local.set $e (v128.load offset=336 (local.get $m)))
      (local.set $x (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a) (local.get $b)))
      (v128.store (local.get $t) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 28 29 30 31 (local.get $x) (local.get $e)))
      (v128.store offset=16 (local.get $t) (i8x16.shuffle 8 9 10 11 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $x) (local.get $e)))
      (local.set $x (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a) (local.get $b)))
      (v128.store offset=32 (local.get $t) (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $x) (local.get $e)))
      (v128.store offset=48 (local.get $t) (v128.load (local.get $m))) (v128.store offset=64 (local.get $t) (v128.load offset=16 (local.get $m)))
      (local.set $w (v128.load offset=32 (local.get $m)))
      (v128.store offset=80 (local.get $t) (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $w) (local.get $w)))
      (v128.store offset=96 (local.get $t) (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $w) (local.get $w)))
      (v128.store offset=112 (local.get $t) (v128.load offset=352 (local.get $m)))
      (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $table (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 128))) (i32.const 0x1f000))))
    (local.set $lo (v128.const f32x4 2.01 2.01 2.01 2.01)) (local.set $two (i8x16.splat (i32.const 2))) (local.set $n (i32.load (i32.const 0x400)))
    (local.set $hi (f32x4.sub (f32x4.convert_i32x4_s (v128.load (i32.const 0x450))) (local.get $lo)))
    ;; sixteen parcels at a glance: which are ice of a piece
    (block $done (loop $sixteen (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $k (i8x16.bitmask (v128.andnot (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (local.get $two)) (i8x16.eq (v128.load offset=0x5ec640 (local.get $i)) (local.get $none)))))
      (if (i32.lt_s (i32.sub (local.get $n) (local.get $i)) (i32.const 16)) (then (local.set $k (i32.and (local.get $k) (i32.sub (i32.shl (i32.const 1) (i32.sub (local.get $n) (local.get $i))) (i32.const 1))))))
      (if (local.get $k) (then (loop $parcel
        (local.set $q (i32.add (local.get $i) (i32.ctz (local.get $k))))
        (local.set $t (i32.shl (i32.load8_u offset=0x5ec640 (local.get $q)) (i32.const 7))) (local.set $q (i32.shl (local.get $q) (i32.const 4)))
        ;; its arm after the turn; its new place, held 2.01 cells inside every side, an open one too
        (local.set $x (v128.load offset=0x214000 (local.get $q))) (local.set $a (f32x4.sub (local.get $x) (v128.load offset=0x1d030 (local.get $t))))
        (local.set $e (f32x4.add (f32x4.add
            (f32x4.mul (v128.load offset=0x1d000 (local.get $t)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $a) (local.get $a)))
            (f32x4.mul (v128.load offset=0x1d010 (local.get $t)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $a) (local.get $a))))
          (f32x4.mul (v128.load offset=0x1d020 (local.get $t)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $a) (local.get $a)))))
        (v128.store offset=0x214000 (local.get $q) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31
          (f32x4.pmin (f32x4.pmax (f32x4.add (v128.load offset=0x1d070 (local.get $t)) (local.get $e)) (local.get $lo)) (local.get $hi)) (local.get $x)))
        ;; its speed: the piece's, and the spin times the arm
        (local.set $v (f32x4.add (v128.load offset=0x1d040 (local.get $t)) (f32x4.sub
          (f32x4.mul (v128.load offset=0x1d050 (local.get $t)) (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $e) (local.get $e)))
          (f32x4.mul (v128.load offset=0x1d060 (local.get $t)) (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $e) (local.get $e))))))
        (v128.store offset=0x394140 (local.get $q) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (local.get $v) (v128.load offset=0x394140 (local.get $q))))
        (br_if $parcel (local.tee $k (i32.and (local.get $k) (i32.sub (local.get $k) (i32.const 1))))))))
      (local.set $i (i32.add (local.get $i) (i32.const 16))) (br $sixteen)))))
  ;; the things: one frozen in goes as its piece goes, and all turn
  (local.set $m (i32.const 0x8180))
  (loop $things
    (if (i32.load offset=224 (local.get $m)) (then
      (local.set $o (call $mover (i32.load offset=236 (local.get $m)))) (local.set $x (v128.load offset=352 (local.get $m)))
      (if (i32.ne (local.get $o) (local.get $m)) (then
        (local.set $e (call $out3 (i32.add (local.get $o) (i32.const 304)) (f32x4.sub (v128.load (local.get $m)) (v128.load (local.get $o)))))
        (local.set $x (f32x4.add (v128.load offset=352 (local.get $o)) (local.get $e))) (local.set $w (v128.load offset=32 (local.get $o)))
        (v128.store offset=16 (local.get $m) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (f32x4.add (v128.load offset=16 (local.get $o)) (call $cross3 (local.get $w) (local.get $e))) (v128.load offset=16 (local.get $m))))
        (v128.store offset=32 (local.get $m) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (local.get $w) (v128.load offset=32 (local.get $m))))))
      (v128.store (local.get $m) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (local.get $x) (v128.load (local.get $m))))
      ;; this step's turn $a times the turn it had $b, made whole again
      (local.set $a (v128.load offset=368 (local.get $o))) (local.set $b (v128.load offset=48 (local.get $m)))
      (local.set $x (f32x4.sub (f32x4.add (f32x4.add
          (f32x4.mul (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $a) (local.get $a)) (local.get $b))
          (v128.xor (f32x4.mul (i8x16.shuffle 4 5 6 7 4 5 6 7 8 9 10 11 12 13 14 15 (local.get $a) (local.get $a)) (i8x16.shuffle 4 5 6 7 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $b) (local.get $b))) (v128.const i32x4 0x80000000 0 0 0)))
          (v128.xor (f32x4.mul (i8x16.shuffle 8 9 10 11 8 9 10 11 12 13 14 15 4 5 6 7 (local.get $a) (local.get $a)) (i8x16.shuffle 8 9 10 11 12 13 14 15 4 5 6 7 8 9 10 11 (local.get $b) (local.get $b))) (v128.const i32x4 0x80000000 0 0 0)))
        (f32x4.mul (i8x16.shuffle 12 13 14 15 12 13 14 15 4 5 6 7 8 9 10 11 (local.get $a) (local.get $a)) (i8x16.shuffle 12 13 14 15 8 9 10 11 12 13 14 15 4 5 6 7 (local.get $b) (local.get $b)))))
      (local.set $w (f32x4.mul (local.get $x) (local.get $x)))
      (v128.store offset=48 (local.get $m) (f32x4.mul (local.get $x) (f32x4.splat (f32.div (f32.const 1) (f32.sqrt
        (f32.add (f32.add (f32x4.extract_lane 0 (local.get $w)) (f32x4.extract_lane 1 (local.get $w))) (f32.add (f32x4.extract_lane 2 (local.get $w)) (f32x4.extract_lane 3 (local.get $w)))))))))
      (call $turn (local.get $m))))
    (br_if $things (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xa580))))
  ;; the pieces
  (loop $pieces
    (if (i32.load offset=224 (local.get $m)) (then (v128.store (local.get $m) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (v128.load offset=352 (local.get $m)) (v128.load (local.get $m))))))
    (br_if $pieces (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xe000)))))
