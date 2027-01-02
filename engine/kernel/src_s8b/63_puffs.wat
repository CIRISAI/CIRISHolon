;; =====================================================================================================
;; 63_puffs.wat -- tier S8a, call 13, the steam climbs and leaves.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   A parcel of steam in water is a bubble: the water carries it along and it climbs. A parcel of steam in air is a
;;   piece of cloud, and it climbs on its own. The die tosses each of them a little, so a cloud thins as it climbs. A
;;   closed side turns steam back. At an open side, and always at the top, it leaves the world and is counted.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): hot things boil the water at their skin, and what has boiled climbs
;;   and goes. The gate P3 holds its bits, P4 what it changed, and P5 the count of the parcels that left.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly. $c_puffs
;;   hands each parcel that leaves to the count of the sky, and $take hands its heat to the account of what went out.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 13; the die of B1, laws 24 to 26 of B3, the pull to a middle of B5.
;; REFEREE. holon-splash-ref/src/heat.rs, `Splash::puffs`; `pull_at` and `rnd` of state.rs, written out. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: px and pv of the parcels of steam (the fourth number of px is a bubble's room in water and 0 in air, that
;;   of pv is 0); rng; n_sky of the books (0x5b8). Through $take also n, the books' out and all six arrays of parcels.
;;   Reads: pk, ty, the first number of fu, fv and fw; n, nsteam, nx, ny, nz, sz, closed, gs, the pull; laws 24 to 26.
;;   Working room, 0x1d000 to 0x1d310, sixteen bytes a place. $puffs_fixed lays one number four times over at each:
;;     0x1d000 the step, 0x1d010 nx, 0x1d020 sz, 0x1d030 2^23, 0x1d040 the 23 bits under it
;;     0x1d050 the share of its way that steam in air goes, 0x1d060 the bits in which the share in water differs
;;     0x1d070 how hard steam in air is tossed, 0x1d080 the bits in which that differs in water
;;     0x1d090 2^-24, 0x1d0a0 a half, 0x1d0b0 a bubble's room
;;     0x1d0c0 the low sides, 0x1d0d0, 0x1d0e0 and 0x1d0f0 the high sides of x, y and z
;;     0x1d100 to 0x1d140 a mask for each of -x +x -y +y -z, all ones where it is open; 0x1d150 is free
;;     0x1d160 the planet's size, 0x1d170 its pull with the sign turned, 0x1d180 that times the size twice
;;     0x1d190 a thousandth, 0x1d1a0 the slope of a cloud's climb, 0x1d1b0 -1, 0x1d1c0 1, 0x1d1d0 4, 0x1d1e0 -0.3
;;     0x1d1f0 how fast a bubble climbs, 0x1d200 how fast a cloud does
;;     0x1d210 to 0x1d230 a bubble's climb along x, y and z in an even pull, 0x1d240 to 0x1d260 a cloud's
;;     0x1d270 the kind of a cell of water; 0x1d280 to 0x1d2f0 are free
;;   0x1d300 where the four parcels at work stand, four bytes each: sixteen times their number.
;;
;; CALLS.     $xyz, $mx, $len3 (10_sums.wat); $take (20_setup.wat).
;; CALLED BY. 99_calls.wat: $c_puffs.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (passed_over, rates_swapped, die_place, side_steam, no_planet).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Steam goes in the order of its parcels, four at once, a lane each. Water or air is a mask and no branch: they lie
;;   mixed. The die throws three numbers for each, x first, and also for one that leaves. What it threw for lanes
;;   after that one, or without a parcel, does not count: the die is set back to where the last one done left it.
;;   Of the four only those before the first that leaves are stored. The last parcel of all takes the place of the one
;;   that left and is looked at next. A lane without a parcel holds the first of the four again and is never stored.
;;   A new speed is the old one and its way to the wanted one, then the toss. The place goes on by the new speed.
;;   The top lets steam out even where it is closed. Kinds are read sixteen at a time: past the last parcel old ones
;;   stand, and the search ends there. Where call 0 counted no steam nothing is done.
;;
;; CONSTANTS. 2.5 and 12 a second: how fast steam comes to the speed it wants, in air and in water, the whole way at
;;   most. 54 and 84 cells a second squared: the toss, times the die less a half. 13, 17 and 5: the die's shifts. 2.01
;;   cells: where a side stands, from the grid's end. 0.3: a closed side turns the speed across it back with that
;;   share of its size. 4 cells, 1/6 and -0.3: over a planet a cloud's climb is whole up to 4 cells, 0 at 10, and
;;   turned round to 0.3 of itself at most. 0.001: the least length that is divided by.
;; =====================================================================================================

;; what is the same for all of them, four times over, laid down from 0x1d000 on so that the loop works nothing out again
(func $puffs_fixed (param $dt f32) (local $k v128) (local $g v128) (local $big f32) (local $gs f32) (local $s i32)
  (local.set $g (v128.load (i32.const 0x490))) (local.set $big (f32x4.extract_lane 3 (local.get $g))) (local.set $gs (f32.load (i32.const 0x48c))) (local.set $s (i32.load (i32.const 0x464)))
  ;; the step; a cell's place by rows and floors; 2^23 and the bits under it; the kind of a cell of water
  (v128.store (i32.const 0x1d000) (f32x4.splat (local.get $dt))) (v128.store (i32.const 0x1d010) (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x450)))) (v128.store (i32.const 0x1d020) (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x45c))))
  (v128.store (i32.const 0x1d030) (v128.const f32x4 0x1p23 0x1p23 0x1p23 0x1p23)) (v128.store (i32.const 0x1d040) (v128.const i32x4 0x7fffff 0x7fffff 0x7fffff 0x7fffff)) (v128.store (i32.const 0x1d270) (v128.const i32x4 1 1 1 1))
  ;; how fast steam comes to the speed it wants, in air, and what differs in water; how much it is tossed, the same way
  (local.set $k (f32x4.pmin (f32x4.mul (v128.const f32x4 2.5 12 0 0) (f32x4.splat (local.get $dt))) (v128.const f32x4 1 1 1 1)))
  (v128.store (i32.const 0x1d050) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $k) (local.get $k))) (v128.store (i32.const 0x1d060) (v128.xor (v128.load (i32.const 0x1d050)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $k) (local.get $k))))
  (v128.store (i32.const 0x1d070) (v128.const f32x4 54 54 54 54)) (v128.store (i32.const 0x1d080) (v128.xor (v128.const f32x4 54 54 54 54) (v128.const f32x4 84 84 84 84)))
  ;; the die's last place, a half, a bubble's volume
  (v128.store (i32.const 0x1d090) (v128.const f32x4 0x1p-24 0x1p-24 0x1p-24 0x1p-24)) (v128.store (i32.const 0x1d0a0) (v128.const f32x4 0.5 0.5 0.5 0.5)) (v128.store (i32.const 0x1d0b0) (v128.load32_splat (i32.const 0x520)))
  ;; the sides, and a mask for each that is open: -x +x -y +y -z, and the top, which always is
  (v128.store (i32.const 0x1d0c0) (v128.const f32x4 2.01 2.01 2.01 2.01))
  (v128.store (i32.const 0x1d0d0) (f32x4.sub (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x450))) (v128.const f32x4 2.01 2.01 2.01 2.01))) (v128.store (i32.const 0x1d0e0) (f32x4.sub (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x454))) (v128.const f32x4 2.01 2.01 2.01 2.01))) (v128.store (i32.const 0x1d0f0) (f32x4.sub (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x458))) (v128.const f32x4 2.01 2.01 2.01 2.01)))
  (v128.store (i32.const 0x1d100) (i32x4.splat (i32.sub (i32.and (local.get $s) (i32.const 1)) (i32.const 1)))) (v128.store (i32.const 0x1d110) (i32x4.splat (i32.sub (i32.and (i32.shr_u (local.get $s) (i32.const 1)) (i32.const 1)) (i32.const 1)))) (v128.store (i32.const 0x1d120) (i32x4.splat (i32.sub (i32.and (i32.shr_u (local.get $s) (i32.const 2)) (i32.const 1)) (i32.const 1))))
  (v128.store (i32.const 0x1d130) (i32x4.splat (i32.sub (i32.and (i32.shr_u (local.get $s) (i32.const 3)) (i32.const 1)) (i32.const 1)))) (v128.store (i32.const 0x1d140) (i32x4.splat (i32.sub (i32.and (i32.shr_u (local.get $s) (i32.const 4)) (i32.const 1)) (i32.const 1))))
  ;; a planet: its size, its pull with the sign turned, the same times its size twice, a thousandth, the slope of a cloud's climb (none where the size is under zero), and some plain numbers
  (v128.store (i32.const 0x1d160) (f32x4.splat (local.get $big))) (v128.store (i32.const 0x1d170) (f32x4.splat (f32.neg (local.get $gs)))) (v128.store (i32.const 0x1d180) (f32x4.splat (f32.mul (f32.mul (f32.neg (local.get $gs)) (local.get $big)) (local.get $big))))
  (v128.store (i32.const 0x1d190) (v128.const f32x4 1e-3 1e-3 1e-3 1e-3)) (v128.store (i32.const 0x1d1a0) (f32x4.splat (select (f32.const 0x1.555556p-3) (f32.const 0) (f32.gt (local.get $big) (f32.const 0)))))
  (v128.store (i32.const 0x1d1b0) (v128.const f32x4 -1 -1 -1 -1)) (v128.store (i32.const 0x1d1c0) (v128.const f32x4 1 1 1 1)) (v128.store (i32.const 0x1d1d0) (v128.const f32x4 4 4 4 4)) (v128.store (i32.const 0x1d1e0) (v128.const f32x4 -0.3 -0.3 -0.3 -0.3))
  (v128.store (i32.const 0x1d1f0) (v128.load32_splat (i32.const 0x524))) (v128.store (i32.const 0x1d200) (v128.load32_splat (i32.const 0x528)))
  ;; an even pull has one way up: a bubble's rise, a cloud's climb
  (local.set $g (call $xyz (local.get $g))) (local.set $g (f32x4.mul (local.get $g) (f32x4.splat (f32.div (f32.const -1) (call $mx (call $len3 (local.get $g)) (f32.const 1e-3))))))
  (local.set $k (f32x4.mul (local.get $g) (v128.load (i32.const 0x1d1f0)))) (v128.store (i32.const 0x1d210) (f32x4.splat (f32x4.extract_lane 0 (local.get $k)))) (v128.store (i32.const 0x1d220) (f32x4.splat (f32x4.extract_lane 1 (local.get $k)))) (v128.store (i32.const 0x1d230) (f32x4.splat (f32x4.extract_lane 2 (local.get $k))))
  (local.set $k (f32x4.mul (local.get $g) (v128.load (i32.const 0x1d200)))) (v128.store (i32.const 0x1d240) (f32x4.splat (f32x4.extract_lane 0 (local.get $k)))) (v128.store (i32.const 0x1d250) (f32x4.splat (f32x4.extract_lane 1 (local.get $k)))) (v128.store (i32.const 0x1d260) (f32x4.splat (f32x4.extract_lane 2 (local.get $k)))))

;; call 13, for a step of $dt seconds: each parcel of steam gets its new speed and place, four at a time in their
;; order. One that passes an open side or the top is taken out, and the parcel put in its place is next
(func $c_puffs (param $dt f32)
  (local $n i32) (local $i i32) (local $a i32) (local $k i32) (local $to i32) (local $planet i32) (local $p0 i32) (local $p1 i32) (local $p2 i32) (local $p3 i32) (local $c0 i32) (local $c1 i32) (local $c2 i32) (local $c3 i32) (local $r i32) (local $r0 i32) (local $r1 i32) (local $r2 i32)
  (local $x v128) (local $y v128) (local $z v128) (local $u v128) (local $v v128) (local $w v128) (local $jx v128) (local $jy v128) (local $jz v128) (local $a0 v128) (local $a1 v128) (local $a2 v128) (local $a3 v128) (local $l v128) (local $d v128) (local $wet v128) (local $rate v128) (local $stir v128)
  (local $bx v128) (local $by v128) (local $bz v128) (local $cx v128) (local $cy v128) (local $cz v128)
  (if (i32.eqz (i32.load (i32.const 0x424))) (then (return)))
  (call $puffs_fixed (local.get $dt)) (local.set $n (i32.load (i32.const 0x400))) (local.set $r (i32.load (i32.const 0x44c))) (local.set $planet (f32.ne (f32.load (i32.const 0x49c)) (f32.const 0))) (local.set $i (i32.const -16))
  (local.set $bx (v128.load (i32.const 0x1d210))) (local.set $by (v128.load (i32.const 0x1d220))) (local.set $bz (v128.load (i32.const 0x1d230))) (local.set $cx (v128.load (i32.const 0x1d240))) (local.set $cy (v128.load (i32.const 0x1d250))) (local.set $cz (v128.load (i32.const 0x1d260)))
  (block $end (loop $four
    ;; the next four parcels of steam: a bit for each among sixteen kinds. Their places at 0x1d300; if they are fewer, the first again
    (local.set $k (i32.const 0))
    (block $full (loop $look
      (block $none (br_if $none (i32.eqz (local.get $a))) (loop $one
        (br_if $full (i32.ge_s (local.tee $to (i32.add (local.get $i) (i32.ctz (local.get $a)))) (local.get $n)))
        (i32.store offset=0x1d300 (i32.shl (local.get $k) (i32.const 2)) (i32.shl (local.get $to) (i32.const 4))) (local.set $a (i32.and (local.get $a) (i32.sub (local.get $a) (i32.const 1))))
        (br_if $full (i32.eq (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4))) (br_if $one (local.get $a))))
      (br_if $full (i32.ge_s (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $n)))
      (local.set $a (i8x16.bitmask (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)))) (br $look)))
    (br_if $end (i32.eqz (local.get $k))) (local.set $p0 (i32.load (i32.const 0x1d300)))
    (local.set $p1 (select (i32.load (i32.const 0x1d304)) (local.get $p0) (i32.gt_u (local.get $k) (i32.const 1)))) (local.set $p2 (select (i32.load (i32.const 0x1d308)) (local.get $p0) (i32.gt_u (local.get $k) (i32.const 2)))) (local.set $p3 (select (i32.load (i32.const 0x1d30c)) (local.get $p0) (i32.gt_u (local.get $k) (i32.const 3))))
    ;; places and speeds, a lane a parcel
    (local.set $a0 (v128.load offset=0x214000 (local.get $p0))) (local.set $a1 (v128.load offset=0x214000 (local.get $p1))) (local.set $a2 (v128.load offset=0x214000 (local.get $p2))) (local.set $a3 (v128.load offset=0x214000 (local.get $p3)))
    (local.set $l (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a0) (local.get $a1))) (local.set $d (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a2) (local.get $a3)))
    (local.set $x (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $l) (local.get $d))) (local.set $y (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $l) (local.get $d)))
    (local.set $z (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a0) (local.get $a1)) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a2) (local.get $a3))))
    (local.set $a0 (v128.load offset=0x394140 (local.get $p0))) (local.set $a1 (v128.load offset=0x394140 (local.get $p1))) (local.set $a2 (v128.load offset=0x394140 (local.get $p2))) (local.set $a3 (v128.load offset=0x394140 (local.get $p3)))
    (local.set $l (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a0) (local.get $a1))) (local.set $d (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a2) (local.get $a3)))
    (local.set $u (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $l) (local.get $d))) (local.set $v (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $l) (local.get $d)))
    (local.set $w (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a0) (local.get $a1)) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a2) (local.get $a3))))
    ;; their cells: a whole number under 2^23, added to 2^23, is what stands in the number's last 23 bits
    (local.set $l (v128.and (v128.load (i32.const 0x1d040)) (f32x4.add (v128.load (i32.const 0x1d030)) (f32x4.add (f32x4.add (f32x4.trunc (local.get $x)) (f32x4.mul (v128.load (i32.const 0x1d010)) (f32x4.trunc (local.get $y)))) (f32x4.mul (v128.load (i32.const 0x1d020)) (f32x4.trunc (local.get $z)))))))
    (local.set $c0 (i32x4.extract_lane 0 (local.get $l))) (local.set $c1 (i32x4.extract_lane 1 (local.get $l))) (local.set $c2 (i32x4.extract_lane 2 (local.get $l))) (local.set $c3 (i32x4.extract_lane 3 (local.get $l)))
    (local.set $wet (i32x4.eq (v128.load (i32.const 0x1d270)) (v128.load8_lane offset=0xae5180 12 (local.get $c3) (v128.load8_lane offset=0xae5180 8 (local.get $c2) (v128.load8_lane offset=0xae5180 4 (local.get $c1) (v128.load8_lane offset=0xae5180 0 (local.get $c0) (v128.const i64x2 0 0)))))))
    (local.set $c0 (i32.shl (local.get $c0) (i32.const 3))) (local.set $c1 (i32.shl (local.get $c1) (i32.const 3))) (local.set $c2 (i32.shl (local.get $c2) (i32.const 3))) (local.set $c3 (i32.shl (local.get $c3) (i32.const 3)))
    (if (local.get $planet) (then
      ;; the pull at each, and the way against it
      (local.set $a0 (f32x4.sub (local.get $x) (v128.load32_splat (i32.const 0x490)))) (local.set $a1 (f32x4.sub (local.get $y) (v128.load32_splat (i32.const 0x494)))) (local.set $a2 (f32x4.sub (local.get $z) (v128.load32_splat (i32.const 0x498))))
      (local.set $l (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $a0) (local.get $a0)) (f32x4.mul (local.get $a1) (local.get $a1))) (f32x4.mul (local.get $a2) (local.get $a2))))) (local.set $d (f32x4.pmax (local.get $l) (v128.load (i32.const 0x1d190))))
      (local.set $a3 (f32x4.lt (local.get $d) (v128.load (i32.const 0x1d160))))
      (local.set $a3 (f32x4.div (f32x4.div (v128.bitselect (f32x4.mul (v128.load (i32.const 0x1d170)) (local.get $d)) (v128.load (i32.const 0x1d180)) (local.get $a3)) (v128.bitselect (v128.load (i32.const 0x1d160)) (f32x4.mul (local.get $d) (local.get $d)) (local.get $a3))) (local.get $d)))
      (local.set $a0 (f32x4.mul (local.get $a0) (local.get $a3))) (local.set $a1 (f32x4.mul (local.get $a1) (local.get $a3))) (local.set $a2 (f32x4.mul (local.get $a2) (local.get $a3)))
      (local.set $d (f32x4.div (v128.load (i32.const 0x1d1b0)) (f32x4.pmax (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $a0) (local.get $a0)) (f32x4.mul (local.get $a1) (local.get $a1))) (f32x4.mul (local.get $a2) (local.get $a2)))) (v128.load (i32.const 0x1d190)))))
      (local.set $a0 (f32x4.mul (local.get $a0) (local.get $d))) (local.set $a1 (f32x4.mul (local.get $a1) (local.get $d))) (local.set $a2 (f32x4.mul (local.get $a2) (local.get $d)))
      ;; a cloud climbs to four cells over the planet's skin and comes to rest higher up
      (local.set $l (f32x4.sub (v128.load (i32.const 0x1d1c0)) (f32x4.mul (f32x4.sub (f32x4.sub (local.get $l) (v128.load (i32.const 0x1d160))) (v128.load (i32.const 0x1d1d0))) (v128.load (i32.const 0x1d1a0)))))
      (local.set $l (f32x4.mul (v128.load (i32.const 0x1d200)) (f32x4.pmin (f32x4.pmax (local.get $l) (v128.load (i32.const 0x1d1e0))) (v128.load (i32.const 0x1d1c0))))) (local.set $d (v128.load (i32.const 0x1d1f0)))
      (local.set $bx (f32x4.mul (local.get $a0) (local.get $d))) (local.set $by (f32x4.mul (local.get $a1) (local.get $d))) (local.set $bz (f32x4.mul (local.get $a2) (local.get $d)))
      (local.set $cx (f32x4.mul (local.get $a0) (local.get $l))) (local.set $cy (f32x4.mul (local.get $a1) (local.get $l))) (local.set $cz (f32x4.mul (local.get $a2) (local.get $l)))))
    ;; three numbers of the die for each, x first, one parcel after the other; where the die stands after each of the first three
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jx (i32x4.splat (local.get $r)))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jy (i32x4.splat (local.get $r)))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jz (i32x4.splat (local.get $r))) (local.set $r0 (local.get $r))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jx (i32x4.replace_lane 1 (local.get $jx) (local.get $r)))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jy (i32x4.replace_lane 1 (local.get $jy) (local.get $r)))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jz (i32x4.replace_lane 1 (local.get $jz) (local.get $r))) (local.set $r1 (local.get $r))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jx (i32x4.replace_lane 2 (local.get $jx) (local.get $r)))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jy (i32x4.replace_lane 2 (local.get $jy) (local.get $r)))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jz (i32x4.replace_lane 2 (local.get $jz) (local.get $r))) (local.set $r2 (local.get $r))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jx (i32x4.replace_lane 3 (local.get $jx) (local.get $r)))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jy (i32x4.replace_lane 3 (local.get $jy) (local.get $r)))
    (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5)))) (local.set $jz (i32x4.replace_lane 3 (local.get $jz) (local.get $r)))
    ;; each goes some way to the speed it wants, the water's with its rise or the climb of a cloud, and is tossed by the die less a half
    (local.set $rate (v128.xor (v128.load (i32.const 0x1d050)) (v128.and (v128.load (i32.const 0x1d060)) (local.get $wet)))) (local.set $stir (v128.xor (v128.load (i32.const 0x1d070)) (v128.and (v128.load (i32.const 0x1d080)) (local.get $wet))))
    (local.set $l (v128.load32_lane offset=0xed57c0 3 (local.get $c3) (v128.load32_lane offset=0xed57c0 2 (local.get $c2) (v128.load32_lane offset=0xed57c0 1 (local.get $c1) (v128.load32_zero offset=0xed57c0 (local.get $c0))))))
    (local.set $u (f32x4.add (f32x4.add (local.get $u) (f32x4.mul (f32x4.sub (v128.bitselect (f32x4.add (local.get $l) (local.get $bx)) (local.get $cx) (local.get $wet)) (local.get $u)) (local.get $rate)))
      (f32x4.mul (f32x4.mul (f32x4.sub (f32x4.mul (f32x4.convert_i32x4_s (i32x4.shr_u (local.get $jx) (i32.const 8))) (v128.load (i32.const 0x1d090))) (v128.load (i32.const 0x1d0a0))) (local.get $stir)) (v128.load (i32.const 0x1d000)))))
    (local.set $l (v128.load32_lane offset=0x1055900 3 (local.get $c3) (v128.load32_lane offset=0x1055900 2 (local.get $c2) (v128.load32_lane offset=0x1055900 1 (local.get $c1) (v128.load32_zero offset=0x1055900 (local.get $c0))))))
    (local.set $v (f32x4.add (f32x4.add (local.get $v) (f32x4.mul (f32x4.sub (v128.bitselect (f32x4.add (local.get $l) (local.get $by)) (local.get $cy) (local.get $wet)) (local.get $v)) (local.get $rate)))
      (f32x4.mul (f32x4.mul (f32x4.sub (f32x4.mul (f32x4.convert_i32x4_s (i32x4.shr_u (local.get $jy) (i32.const 8))) (v128.load (i32.const 0x1d090))) (v128.load (i32.const 0x1d0a0))) (local.get $stir)) (v128.load (i32.const 0x1d000)))))
    (local.set $l (v128.load32_lane offset=0x11d5a40 3 (local.get $c3) (v128.load32_lane offset=0x11d5a40 2 (local.get $c2) (v128.load32_lane offset=0x11d5a40 1 (local.get $c1) (v128.load32_zero offset=0x11d5a40 (local.get $c0))))))
    (local.set $w (f32x4.add (f32x4.add (local.get $w) (f32x4.mul (f32x4.sub (v128.bitselect (f32x4.add (local.get $l) (local.get $bz)) (local.get $cz) (local.get $wet)) (local.get $w)) (local.get $rate)))
      (f32x4.mul (f32x4.mul (f32x4.sub (f32x4.mul (f32x4.convert_i32x4_s (i32x4.shr_u (local.get $jz) (i32.const 8))) (v128.load (i32.const 0x1d090))) (v128.load (i32.const 0x1d0a0))) (local.get $stir)) (v128.load (i32.const 0x1d000)))))
    (local.set $d (v128.load (i32.const 0x1d000))) (local.set $x (f32x4.add (local.get $x) (f32x4.mul (local.get $u) (local.get $d)))) (local.set $y (f32x4.add (local.get $y) (f32x4.mul (local.get $v) (local.get $d)))) (local.set $z (f32x4.add (local.get $z) (f32x4.mul (local.get $w) (local.get $d))))
    ;; over a side? A shut one turns it back, an open one lets it out. $to is how many of the four stay before one leaves
    (local.set $to (local.get $k)) (local.set $c0 (i32.const 0)) (local.set $d (v128.load (i32.const 0x1d0c0)))
    (if (i32x4.bitmask (v128.or (v128.or (v128.or (f32x4.lt (local.get $x) (local.get $d)) (f32x4.lt (local.get $y) (local.get $d))) (f32x4.lt (local.get $z) (local.get $d)))
        (v128.or (v128.or (f32x4.gt (local.get $x) (v128.load (i32.const 0x1d0d0))) (f32x4.gt (local.get $y) (v128.load (i32.const 0x1d0e0)))) (f32x4.gt (local.get $z) (v128.load (i32.const 0x1d0f0)))))) (then
      (local.set $a0 (f32x4.lt (local.get $x) (local.get $d))) (local.set $a1 (f32x4.gt (local.get $x) (v128.load (i32.const 0x1d0d0)))) (local.set $l (v128.or (v128.and (local.get $a0) (v128.load (i32.const 0x1d100))) (v128.and (local.get $a1) (v128.load (i32.const 0x1d110)))))
      (local.set $a2 (f32x4.mul (f32x4.abs (local.get $u)) (v128.const f32x4 0.3 0.3 0.3 0.3))) (local.set $u (v128.bitselect (f32x4.neg (local.get $a2)) (v128.bitselect (local.get $a2) (local.get $u) (local.get $a0)) (local.get $a1))) (local.set $x (v128.bitselect (v128.load (i32.const 0x1d0d0)) (v128.bitselect (local.get $d) (local.get $x) (local.get $a0)) (local.get $a1)))
      (local.set $a0 (f32x4.lt (local.get $y) (local.get $d))) (local.set $a1 (f32x4.gt (local.get $y) (v128.load (i32.const 0x1d0e0)))) (local.set $l (v128.or (local.get $l) (v128.or (v128.and (local.get $a0) (v128.load (i32.const 0x1d120))) (v128.and (local.get $a1) (v128.load (i32.const 0x1d130))))))
      (local.set $a2 (f32x4.mul (f32x4.abs (local.get $v)) (v128.const f32x4 0.3 0.3 0.3 0.3))) (local.set $v (v128.bitselect (f32x4.neg (local.get $a2)) (v128.bitselect (local.get $a2) (local.get $v) (local.get $a0)) (local.get $a1))) (local.set $y (v128.bitselect (v128.load (i32.const 0x1d0e0)) (v128.bitselect (local.get $d) (local.get $y) (local.get $a0)) (local.get $a1)))
      (local.set $a0 (f32x4.lt (local.get $z) (local.get $d))) (local.set $l (v128.or (local.get $l) (v128.or (v128.and (local.get $a0) (v128.load (i32.const 0x1d140))) (f32x4.gt (local.get $z) (v128.load (i32.const 0x1d0f0))))))
      (local.set $w (v128.bitselect (f32x4.mul (f32x4.abs (local.get $w)) (v128.const f32x4 0.3 0.3 0.3 0.3)) (local.get $w) (local.get $a0))) (local.set $z (v128.bitselect (local.get $d) (local.get $z) (local.get $a0)))
      (if (local.tee $c0 (i32.and (i32x4.bitmask (local.get $l)) (i32.sub (i32.shl (i32.const 1) (local.get $k)) (i32.const 1)))) (then (local.set $to (i32.ctz (local.get $c0)))))))
    ;; back to their places, the bubble's volume as the fourth number, one of no weight in air
    (local.set $wet (v128.and (local.get $wet) (v128.load (i32.const 0x1d0b0)))) (local.set $l (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $x) (local.get $y))) (local.set $d (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $z) (local.get $wet)))
    (local.set $a0 (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $u) (local.get $v))) (local.set $a1 (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $w) (v128.const i64x2 0 0)))
    (block $out
      (br_if $out (i32.eqz (local.get $to))) (v128.store offset=0x214000 (local.get $p0) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $l) (local.get $d))) (v128.store offset=0x394140 (local.get $p0) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $a1)))
      (br_if $out (i32.lt_u (local.get $to) (i32.const 2))) (v128.store offset=0x214000 (local.get $p1) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $l) (local.get $d))) (v128.store offset=0x394140 (local.get $p1) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $a1)))
      (local.set $l (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $x) (local.get $y))) (local.set $d (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $z) (local.get $wet)))
      (local.set $a0 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $u) (local.get $v))) (local.set $a1 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $w) (v128.const i64x2 0 0)))
      (br_if $out (i32.lt_u (local.get $to) (i32.const 3))) (v128.store offset=0x214000 (local.get $p2) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $l) (local.get $d))) (v128.store offset=0x394140 (local.get $p2) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $a1)))
      (br_if $out (i32.lt_u (local.get $to) (i32.const 4))) (v128.store offset=0x214000 (local.get $p3) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $l) (local.get $d))) (v128.store offset=0x394140 (local.get $p3) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $a1))))
    ;; the die stands where the last one that was thrown for left it. Where one is gone, the last parcel of all takes its place and is looked at next
    (local.set $c1 (select (local.get $to) (i32.sub (local.get $k) (i32.const 1)) (local.get $c0)))
    (if (i32.lt_u (local.get $c1) (i32.const 3)) (then (local.set $r (select (local.get $r2) (select (local.get $r1) (local.get $r0) (local.get $c1)) (i32.eq (local.get $c1) (i32.const 2))))))
    (if (local.get $c0) (then
      (i64.store (i32.const 0x5b8) (i64.add (i64.load (i32.const 0x5b8)) (i64.const 1))) (local.set $i (i32.shr_u (i32.load offset=0x1d300 (i32.shl (local.get $to) (i32.const 2))) (i32.const 4)))
      (call $take (local.get $i)) (local.set $n (i32.load (i32.const 0x400))) (local.set $i (i32.sub (local.get $i) (i32.const 16))) (local.set $a (i32.const 0))))
    (br $four)))
  (i32.store (i32.const 0x44c) (local.get $r)))
