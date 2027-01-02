;; =====================================================================================================
;; 31_meet.wat -- tier S8a, call 1, where things and ice meet the world and one another.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   A thing is not to go through a wall, a rock or another thing, and neither is a piece of ice. This call finds the
;;   spots where two of them touch or are about to: which way leads out there, how wide the gap is and how fast the
;;   two come together. A thing is looked at by its balls and by the round corners of its boxes, a piece of ice by its
;;   parcels. The spots go into a list, and later calls push and break there.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): things and ice pile up, knock together and break. Calls 2 and 9 settle
;;   these meetings, call 12 breaks ice there. The gate P3 holds its bits and P4 what it changed, all but pairs.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 1; B1 (the order of a sum), B2 (the most of each), B4 (a part, a meeting).
;; REFEREE. holon-splash-ref/src/body.rs, `Splash::meet`, `touch`, `hit`; ice.rs, `meet_ice`, `see`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: nhits and hits, npairs and pairs. Reads: n, nx, ny, nz, sz, closed, rp, nice, nworld, world, shapes, mv,
;;   px, pk, pl, wn; lc and nm as the last step left them; the global $near of 10_sums.wat, which $gap sets.
;;   Working room for the things, 0x1d000 to 0x1da70: 0x1d000 the corners at work, eight x, eight y, eight z. 0x1d080
;;   x, 0x1d0e0 y, 0x1d140 z of the middles of things 1 to 24, 0x1d1a0 the radius of the ball that holds each. 0x1d200
;;   what this part of a thing touches, 48 bytes each, 45 at most: 0 what it is (0 to 5 a wall, from 16 a still solid,
;;   from 64 a mover), 4 which corners, a bit each, 16 the eight gaps.
;;   Working room for the ice, 0x1d000 to 0x1f520: 0x1d000 a byte for every piece and what it can touch, set to 0
;;   first, 96 a piece (a mover by its number, 64 on the walls, 72 on the still solids): one more than the number of
;;   their pair, or 0. 0x1e800 how far out the four corners of each pair are, 16 bytes a pair. 0x1f000 the cells of
;;   the four parcels at work, 0x1f010 which still solids each touches, a bit each, 0x1f020 the last place inside the
;;   walls, 0x1f030 the six gaps to the walls. 0x1f100 the gaps of the four to each still solid, 16 bytes each.
;;   0x1f200 + 32 b their gaps to thing b, and at 16 the number of the first of the four, -1 before any.
;;
;; CALLS.     $gap, $part_way, $mx, $mover, $mn, $len3, $xyz, $scale3 (10_sums.wat).
;; CALLED BY. 99_calls.wat: $c_meet.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (ice_way_out, ball_size, tooth_rock, tooth_thing, tooth_ice).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Eight corners of a thing or four parcels of ice go at once, their x, y and z in lanes. What touches is then taken
;;   one by one in the referee's order, which is that of the list. First the loose things (there, not held) by number,
;;   their parts, a part's corners (x turns first, z last), and at each the walls (low before high, x y z), the still
;;   solids, the things. Then the ice, parcel by parcel: walls, still solids, things, the other piece. Its pairs stand
;;   in the order of their first touch, each with up to four corners. All past 512 meetings or 128 pairs is dropped.
;;   A meeting is between two roots that differ: what is frozen in stands for its piece. It starts without a push.
;;   Of two loose balls the lower number alone looks. A piece that stands fast meets no wall and no still solid, and a
;;   parcel meets another piece only where the cell has the name of a lower one than its own.
;;   A look from afar takes in more than the test itself does, so nothing that touches is passed over.
;;   Of a pair the ways out are added parcel by parcel, the smallest gap stays, a corner gives way to one farther out.
;;   Behind the last parcel the lanes hold old bytes. No bit asks for them, and no cell of theirs is looked up.
;;
;; CONSTANTS. In cells. 2: the margin. 0.05 and 0.04: under this gap a thing meets, and ice. 0.15, and 4e-6 of its
;;   place for the rounding: how much wider the ball round a part is. 0.1: a corner's ball farther than this from the
;;   ball that holds a thing is left alone. 0.05 more than rp: how near a wall a parcel is looked at. -0.15: the gap
;;   of two pieces in one cell. 0.5: a corner nearer than this to one before it is left out; also the half that finds
;;   a part's middle. 1e-3: the least way out that counts, and the least distance of two middles. 9: a pair's gap
;;   before any. 1e9 and -1e9: beyond all. 2^23 and 0x3ffff: a cell's number is the low 18 bits of its sum with 2^23.
;; =====================================================================================================

;; one meeting more: at $c, $n the way out of $b, $d the gap, $e the bounce, $mu the friction. What is frozen in is its piece
(func $meet_hit (param $a i32) (param $b i32) (param $c v128) (param $n v128) (param $d f32) (param $e f32) (param $mu f32) (local $h i32) (local $u v128) (local $w v128) (local $s v128)
  (local.set $h (i32.load (i32.const 0x410))) (if (i32.ge_u (local.get $h) (i32.const 512)) (then (return)))
  (local.set $a (i32.load offset=0x80ec (i32.mul (local.get $a) (i32.const 384)))) (local.set $b (i32.load offset=0x80ec (i32.mul (local.get $b) (i32.const 384)))) (if (i32.eq (local.get $a) (local.get $b)) (then (return)))
  (i32.store (i32.const 0x410) (i32.add (local.get $h) (i32.const 1))) (local.set $h (i32.mul (local.get $h) (i32.const 80))) (local.set $n (v128.and (local.get $n) (v128.const i32x4 -1 -1 -1 0)))
  (v128.store offset=0x10000 (local.get $h) (f32x4.replace_lane 3 (local.get $c) (local.get $d))) (v128.store offset=0x10010 (local.get $h) (local.get $n)) (v128.store offset=0x10020 (local.get $h) (v128.const i64x2 0 0))
  (i32.store offset=0x10030 (local.get $h) (i32.const 0)) (f32.store offset=0x10038 (local.get $h) (local.get $e)) (f32.store offset=0x1003c (local.get $h) (local.get $mu)) (i32.store offset=0x10040 (local.get $h) (local.get $a)) (i32.store offset=0x10044 (local.get $h) (local.get $b)) (i64.store offset=0x10048 (local.get $h) (i64.const 0))
  ;; how fast the two part there: each one's speed and its spin times the arm
  (local.set $a (i32.mul (local.get $a) (i32.const 384))) (local.set $u (f32x4.sub (local.get $c) (v128.load offset=0x8000 (local.get $a)))) (local.set $w (v128.load offset=0x8020 (local.get $a)))
  (local.set $s (f32x4.add (v128.load offset=0x8010 (local.get $a)) (f32x4.sub
    (f32x4.mul (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $w) (local.get $w)) (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $u) (local.get $u)))
    (f32x4.mul (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $w) (local.get $w)) (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $u) (local.get $u))))))
  (local.set $b (i32.mul (local.get $b) (i32.const 384))) (local.set $u (f32x4.sub (local.get $c) (v128.load offset=0x8000 (local.get $b)))) (local.set $w (v128.load offset=0x8020 (local.get $b)))
  (local.set $s (f32x4.mul (f32x4.sub (local.get $s) (f32x4.add (v128.load offset=0x8010 (local.get $b)) (f32x4.sub
    (f32x4.mul (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $w) (local.get $w)) (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $u) (local.get $u)))
    (f32x4.mul (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $w) (local.get $w)) (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $u) (local.get $u)))))) (local.get $n)))
  (f32.store offset=0x10034 (local.get $h) (f32.add (f32.add (f32x4.extract_lane 0 (local.get $s)) (f32x4.extract_lane 1 (local.get $s))) (f32x4.extract_lane 2 (local.get $s)))))
;; the way off wall $w
(func $meet_off (param $w i32) (result v128)
  (v128.and (i32x4.eq (i32x4.splat (i32.shr_u (local.get $w) (i32.const 1))) (v128.const i32x4 0 1 2 3)) (f32x4.splat (select (f32.const -1) (f32.const 1) (i32.and (local.get $w) (i32.const 1))))))

;; how far four points are from the parts from $p to $e
(func $meet_gap (param $p i32) (param $e i32) (param $x v128) (param $y v128) (param $z v128) (result v128)
  (local $g v128) (local $a v128) (local $b v128) (local $c v128) (local $r v128) (local $q v128) (local $none v128) (local $k i32)
  (local.set $g (v128.const f32x4 1e9 1e9 1e9 1e9))
  (block $end (loop $part (br_if $end (i32.ge_u (local.get $p) (local.get $e)))
    (local.set $a (f32x4.sub (local.get $x) (v128.load32_splat (local.get $p)))) (local.set $b (f32x4.sub (local.get $y) (v128.load32_splat offset=4 (local.get $p)))) (local.set $c (f32x4.sub (local.get $z) (v128.load32_splat offset=8 (local.get $p))))
    (local.set $k (i32.load offset=12 (local.get $p))) (local.set $r (v128.load32_splat offset=28 (local.get $p)))
    (if (i32.eqz (local.get $k))
      (then (local.set $a (f32x4.sub (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $a) (local.get $a)) (f32x4.mul (local.get $b) (local.get $b))) (f32x4.mul (local.get $c) (local.get $c)))) (local.get $r))))
      (else (if (i32.eq (local.get $k) (i32.const 1))
        (then
          (local.set $a (f32x4.add (f32x4.sub (f32x4.abs (local.get $a)) (v128.load32_splat offset=16 (local.get $p))) (local.get $r))) (local.set $b (f32x4.add (f32x4.sub (f32x4.abs (local.get $b)) (v128.load32_splat offset=20 (local.get $p))) (local.get $r)))
          (local.set $c (f32x4.add (f32x4.sub (f32x4.abs (local.get $c)) (v128.load32_splat offset=24 (local.get $p))) (local.get $r)))
          (local.set $q (f32x4.pmin (f32x4.pmax (f32x4.pmax (local.get $a) (local.get $b)) (local.get $c)) (local.get $none)))
          (local.set $a (f32x4.pmax (local.get $a) (local.get $none))) (local.set $b (f32x4.pmax (local.get $b) (local.get $none))) (local.set $c (f32x4.pmax (local.get $c) (local.get $none)))
          (local.set $a (f32x4.sub (f32x4.add (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $a) (local.get $a)) (f32x4.mul (local.get $b) (local.get $b))) (f32x4.mul (local.get $c) (local.get $c)))) (local.get $q)) (local.get $r))))
        (else (local.set $a (f32x4.add (f32x4.add (f32x4.mul (local.get $a) (v128.load32_splat offset=16 (local.get $p))) (f32x4.mul (local.get $b) (v128.load32_splat offset=20 (local.get $p)))) (f32x4.mul (local.get $c) (v128.load32_splat offset=24 (local.get $p)))))))))
    (local.set $g (f32x4.pmin (local.get $g) (local.get $a))) (local.set $p (i32.add (local.get $p) (i32.const 32))) (br $part)))
  (local.get $g))
;; the first part of the shape of the thing at $m
(func $meet_first (param $m i32) (result i32) (i32.add (i32.const 0xe010) (i32.mul (i32.load offset=232 (local.get $m)) (i32.const 272))))
;; the end of the last part of a shape whose first part is at $p: how many it has stands 16 bytes before that
(func $meet_last (param $p i32) (result i32) (i32.add (local.get $p) (i32.shl (i32.load (i32.sub (local.get $p) (i32.const 16))) (i32.const 5))))
;; how far four places of the world are from its skin: along its own axes, in the shape's own size
(func $meet_from (param $m i32) (param $x v128) (param $y v128) (param $z v128) (result v128) (local $p i32) (local $s v128)
  (local.set $p (call $meet_first (local.get $m))) (local.set $s (v128.load32_splat offset=188 (local.get $m)))
  (local.set $x (f32x4.sub (local.get $x) (v128.load32_splat (local.get $m)))) (local.set $y (f32x4.sub (local.get $y) (v128.load32_splat offset=4 (local.get $m)))) (local.set $z (f32x4.sub (local.get $z) (v128.load32_splat offset=8 (local.get $m))))
  (f32x4.mul (call $meet_gap (local.get $p) (call $meet_last (local.get $p))
      (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (local.get $x) (v128.load32_splat offset=64 (local.get $m))) (f32x4.mul (local.get $y) (v128.load32_splat offset=80 (local.get $m)))) (f32x4.mul (local.get $z) (v128.load32_splat offset=96 (local.get $m)))) (local.get $s))
      (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (local.get $x) (v128.load32_splat offset=68 (local.get $m))) (f32x4.mul (local.get $y) (v128.load32_splat offset=84 (local.get $m)))) (f32x4.mul (local.get $z) (v128.load32_splat offset=100 (local.get $m)))) (local.get $s))
      (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (local.get $x) (v128.load32_splat offset=72 (local.get $m))) (f32x4.mul (local.get $y) (v128.load32_splat offset=88 (local.get $m)))) (f32x4.mul (local.get $z) (v128.load32_splat offset=104 (local.get $m)))) (local.get $s)))
    (v128.load32_splat offset=172 (local.get $m))))
;; the way out of thing $b, at $m, for the place $x: out of the part nearest to it, and back from the thing's own axes
(func $meet_way (param $b i32) (param $m i32) (param $x v128) (result v128) (local $p i32) (local $u v128) (local $v v128) (local $w v128) (local $a v128)
  (local.set $p (call $meet_first (local.get $m)))
  (if (i32.ne (i32.load (i32.sub (local.get $p) (i32.const 16))) (i32.const 1)) (then (drop (call $gap (local.get $b) (local.get $x))) (local.set $p (i32.add (local.get $p) (i32.shl (global.get $near) (i32.const 5))))))
  (local.set $x (f32x4.sub (local.get $x) (v128.load (local.get $m))))
  (local.set $x (call $part_way (local.get $p) (f32x4.mul (f32x4.add (f32x4.add
      (f32x4.mul (v128.load offset=64 (local.get $m)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $x) (local.get $x)))
      (f32x4.mul (v128.load offset=80 (local.get $m)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $x) (local.get $x))))
    (f32x4.mul (v128.load offset=96 (local.get $m)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $x) (local.get $x)))) (v128.load32_splat offset=188 (local.get $m)))))
  (local.set $u (f32x4.mul (v128.load offset=64 (local.get $m)) (local.get $x))) (local.set $v (f32x4.mul (v128.load offset=80 (local.get $m)) (local.get $x))) (local.set $w (f32x4.mul (v128.load offset=96 (local.get $m)) (local.get $x)))
  (local.set $a (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $u) (local.get $v)))
  (f32x4.add (f32x4.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 28 29 30 31 (local.get $a) (local.get $w)) (i8x16.shuffle 8 9 10 11 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $w)))
    (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $u) (local.get $v)) (local.get $w))))

;; thing $b, at $m: each ball of it, and each round corner of a box, against all that is near. $on: a bit for each other thing
;; that is there; $balls: those that are one loose ball
(func $meet_thing (param $b i32) (param $m i32) (param $on i32) (param $balls i32)
  (local $p i32) (local $pe i32) (local $k i32) (local $t i32) (local $end i32) (local $w i32) (local $all i32) (local $bits i32) (local $s i32) (local $o i32) (local $corners i32) (local $walls i32) (local $solids i32) (local $near i32)
  (local $e f32) (local $hold f32) (local $bounce f32) (local $rub f32)
  (local $x0 v128) (local $x1 v128) (local $y0 v128) (local $y1 v128) (local $z0 v128) (local $z1 v128) (local $e4 v128) (local $few v128) (local $lo v128) (local $hi v128) (local $u v128) (local $v v128) (local $lim v128) (local $n v128) (local $at v128) (local $mid v128) (local $top v128)
  (local.set $p (call $meet_first (local.get $m))) (local.set $pe (call $meet_last (local.get $p))) (local.set $few (v128.const f32x4 0.05 0.05 0.05 0.05))
  (local.set $top (f32x4.sub (f32x4.convert_i32x4_s (v128.load (i32.const 0x450))) (v128.const f32x4 2 2 2 2))) (local.set $solids (i32.shl (i32.load (i32.const 0x41c)) (i32.const 5)))
  ;; of two loose balls only the earlier looks at the later
  (if (i32.and (i32.shr_u (local.get $balls) (local.get $b)) (i32.const 1)) (then (local.set $on (i32.and (local.get $on) (i32.xor (i32.and (local.get $balls) (i32.sub (i32.shl (i32.const 1) (local.get $b)) (i32.const 1))) (i32.const -1))))))
  (block $done (loop $part (br_if $done (i32.ge_u (local.get $p) (local.get $pe)))
    (local.set $e (f32.mul (f32.load offset=28 (local.get $p)) (f32.load offset=172 (local.get $m)))) (local.set $e4 (f32x4.splat (local.get $e))) (local.set $u (v128.load32_splat offset=172 (local.get $m)))
    ;; the corners' middles: along the thing's own axes, then in the world. A ball has one
    (local.set $v (v128.const f32x4 0 0 0 0)) (local.set $corners (i32.const 1))
    (if (i32.load offset=12 (local.get $p)) (then (local.set $corners (i32.const 255)) (local.set $v (f32x4.sub (v128.load offset=16 (local.get $p)) (v128.load32_splat offset=28 (local.get $p))))))
    (local.set $lo (f32x4.mul (f32x4.sub (v128.load (local.get $p)) (local.get $v)) (local.get $u))) (local.set $hi (f32x4.mul (f32x4.add (v128.load (local.get $p)) (local.get $v)) (local.get $u)))
    (local.set $u (i8x16.shuffle 0 1 2 3 16 17 18 19 0 1 2 3 16 17 18 19 (local.get $lo) (local.get $hi))) (local.set $v (i8x16.shuffle 4 5 6 7 4 5 6 7 20 21 22 23 20 21 22 23 (local.get $lo) (local.get $hi)))
    (local.set $lo (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $lo) (local.get $lo))) (local.set $hi (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $hi) (local.get $hi)))
    (local.set $n (f32x4.add (f32x4.mul (local.get $u) (v128.load32_splat offset=64 (local.get $m))) (f32x4.mul (local.get $v) (v128.load32_splat offset=68 (local.get $m))))) (local.set $lim (v128.load32_splat offset=72 (local.get $m))) (local.set $at (v128.load32_splat (local.get $m)))
    (local.set $x0 (f32x4.add (local.get $at) (f32x4.add (local.get $n) (f32x4.mul (local.get $lo) (local.get $lim))))) (local.set $x1 (f32x4.add (local.get $at) (f32x4.add (local.get $n) (f32x4.mul (local.get $hi) (local.get $lim)))))
    (local.set $n (f32x4.add (f32x4.mul (local.get $u) (v128.load32_splat offset=80 (local.get $m))) (f32x4.mul (local.get $v) (v128.load32_splat offset=84 (local.get $m))))) (local.set $lim (v128.load32_splat offset=88 (local.get $m))) (local.set $at (v128.load32_splat offset=4 (local.get $m)))
    (local.set $y0 (f32x4.add (local.get $at) (f32x4.add (local.get $n) (f32x4.mul (local.get $lo) (local.get $lim))))) (local.set $y1 (f32x4.add (local.get $at) (f32x4.add (local.get $n) (f32x4.mul (local.get $hi) (local.get $lim)))))
    (local.set $n (f32x4.add (f32x4.mul (local.get $u) (v128.load32_splat offset=96 (local.get $m))) (f32x4.mul (local.get $v) (v128.load32_splat offset=100 (local.get $m))))) (local.set $lim (v128.load32_splat offset=104 (local.get $m))) (local.set $at (v128.load32_splat offset=8 (local.get $m)))
    (local.set $z0 (f32x4.add (local.get $at) (f32x4.add (local.get $n) (f32x4.mul (local.get $lo) (local.get $lim))))) (local.set $z1 (f32x4.add (local.get $at) (f32x4.add (local.get $n) (f32x4.mul (local.get $hi) (local.get $lim)))))
    (v128.store (i32.const 0x1d000) (local.get $x0)) (v128.store (i32.const 0x1d010) (local.get $x1)) (v128.store (i32.const 0x1d020) (local.get $y0)) (v128.store (i32.const 0x1d030) (local.get $y1)) (v128.store (i32.const 0x1d040) (local.get $z0)) (v128.store (i32.const 0x1d050) (local.get $z1))
    (local.set $end (i32.const 0x1d200)) (local.set $all (i32.const 0))
    ;; the middle between the first corner and the last, and a ball round it that holds all eight: what is far from it is left out
    (local.set $mid (f32x4.mul (v128.const f32x4 0.5 0.5 0.5 0) (f32x4.add
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 16 17 18 19 (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $x0) (local.get $y0)) (local.get $z0))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 28 29 30 31 28 29 30 31 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $x1) (local.get $y1)) (local.get $z1)))))
    (local.set $u (f32x4.sub (local.get $x0) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $mid) (local.get $mid)))) (local.set $v (f32x4.sub (local.get $y0) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $mid) (local.get $mid)))) (local.set $n (f32x4.sub (local.get $z0) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $mid) (local.get $mid))))
    (local.set $u (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (local.get $u)) (f32x4.mul (local.get $v) (local.get $v))) (f32x4.mul (local.get $n) (local.get $n))))
    (local.set $u (f32x4.pmax (local.get $u) (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $u) (local.get $u)))) (local.set $v (f32x4.abs (local.get $mid)))
    (local.set $hold (f32.add (f32.add (f32.add (f32.sqrt (call $mx (f32x4.extract_lane 0 (local.get $u)) (f32x4.extract_lane 1 (local.get $u)))) (local.get $e)) (f32.const 0.15))
      (f32.mul (f32.const 4e-6) (f32.add (f32.add (f32x4.extract_lane 0 (local.get $v)) (f32x4.extract_lane 1 (local.get $v))) (f32x4.extract_lane 2 (local.get $v))))))
    (local.set $lim (f32x4.splat (local.get $hold)))
    ;; the walls
    (local.set $walls (i32.and (i32.load (i32.const 0x464)) (i32.and (i32.const 63) (i16x8.bitmask (i8x16.shuffle 0 1 8 9 2 3 10 11 4 5 12 13 6 7 14 15
      (local.tee $u (i16x8.narrow_i32x4_s (f32x4.lt (f32x4.sub (local.get $mid) (local.get $lim)) (v128.const f32x4 2 2 2 2)) (f32x4.lt (f32x4.sub (local.get $top) (local.get $mid)) (local.get $lim)))) (local.get $u))))))
    (if (local.get $walls) (then (loop $wall
      (local.set $w (i32.ctz (local.get $walls))) (local.set $walls (i32.and (local.get $walls) (i32.sub (local.get $walls) (i32.const 1))))
      (local.set $k (i32.shr_u (local.get $w) (i32.const 1))) (local.set $t (i32.shl (local.get $k) (i32.const 5))) (local.set $u (v128.load offset=0x1d000 (local.get $t))) (local.set $v (v128.load offset=0x1d010 (local.get $t)))
      (if (i32.and (local.get $w) (i32.const 1))
        (then (local.set $n (f32x4.splat (f32.sub (f32.convert_i32_u (i32.load offset=0x450 (i32.shl (local.get $k) (i32.const 2)))) (f32.const 2))))
          (local.set $u (f32x4.sub (f32x4.sub (local.get $n) (local.get $u)) (local.get $e4))) (local.set $v (f32x4.sub (f32x4.sub (local.get $n) (local.get $v)) (local.get $e4))))
        (else (local.set $n (v128.const f32x4 2 2 2 2)) (local.set $u (f32x4.sub (f32x4.sub (local.get $u) (local.get $e4)) (local.get $n))) (local.set $v (f32x4.sub (f32x4.sub (local.get $v) (local.get $e4)) (local.get $n)))))
      (local.set $bits (i32.and (i32.or (i32x4.bitmask (f32x4.lt (local.get $u) (local.get $few))) (i32.shl (i32x4.bitmask (f32x4.lt (local.get $v) (local.get $few))) (i32.const 4))) (local.get $corners)))
      (if (local.get $bits) (then
        (i32.store (local.get $end) (local.get $w)) (i32.store offset=4 (local.get $end) (local.get $bits)) (v128.store offset=16 (local.get $end) (local.get $u)) (v128.store offset=32 (local.get $end) (local.get $v))
        (local.set $end (i32.add (local.get $end) (i32.const 48))) (local.set $all (i32.or (local.get $all) (local.get $bits)))))
      (br_if $wall (local.get $walls)))))
    ;; the still solids. No place is nearer to a solid than along the axis on which it is farthest from its box
    (local.set $o (i32.const 0))
    (block $end (loop $solid (br_if $end (i32.ge_u (local.get $o) (local.get $solids)))
      (local.set $k (i32.load offset=0x90c (local.get $o))) (local.set $v (v128.load offset=0x910 (local.get $o))) (if (i32.eqz (local.get $k)) (then (local.set $v (v128.load32_splat offset=0x91c (local.get $o)))))
      (if (i32.or (i32.gt_u (local.get $k) (i32.const 1)) (i32.eqz (i32.and (i32x4.bitmask (f32x4.gt (f32x4.sub (f32x4.abs (f32x4.sub (local.get $mid) (v128.load offset=0x900 (local.get $o)))) (local.get $v)) (local.get $lim))) (i32.const 7)))) (then
        (local.set $k (i32.add (local.get $o) (i32.const 0x900))) (local.set $t (i32.add (local.get $o) (i32.const 0x920)))
        (local.set $u (f32x4.sub (call $meet_gap (local.get $k) (local.get $t) (local.get $x0) (local.get $y0) (local.get $z0)) (local.get $e4))) (local.set $bits (i32x4.bitmask (f32x4.lt (local.get $u) (local.get $few))))
        (if (i32.ne (local.get $corners) (i32.const 1)) (then (local.set $v (f32x4.sub (call $meet_gap (local.get $k) (local.get $t) (local.get $x1) (local.get $y1) (local.get $z1)) (local.get $e4))) (local.set $bits (i32.or (local.get $bits) (i32.shl (i32x4.bitmask (f32x4.lt (local.get $v) (local.get $few))) (i32.const 4))))))
        (if (local.tee $bits (i32.and (local.get $bits) (local.get $corners))) (then
          (i32.store (local.get $end) (i32.add (i32.shr_u (local.get $o) (i32.const 5)) (i32.const 16))) (i32.store offset=4 (local.get $end) (local.get $bits)) (v128.store offset=16 (local.get $end) (local.get $u)) (v128.store offset=32 (local.get $end) (local.get $v))
          (local.set $end (i32.add (local.get $end) (i32.const 48))) (local.set $all (i32.or (local.get $all) (local.get $bits)))))))
      (local.set $o (i32.add (local.get $o) (i32.const 32))) (br $solid)))
    ;; the other things: first those whose ball the middle's ball is near, four at once
    (local.set $near (i32.const 0))
    (if (local.get $on) (then
      (local.set $k (i32.const 0))
      (loop $four
        (local.set $u (f32x4.sub (v128.load offset=0x1d080 (local.get $k)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $mid) (local.get $mid)))) (local.set $v (f32x4.sub (v128.load offset=0x1d0e0 (local.get $k)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $mid) (local.get $mid)))) (local.set $n (f32x4.sub (v128.load offset=0x1d140 (local.get $k)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $mid) (local.get $mid))))
        (local.set $at (f32x4.add (v128.load offset=0x1d1a0 (local.get $k)) (local.get $lim)))
        (local.set $near (i32.or (local.get $near) (i32.shl (i32x4.bitmask (f32x4.gt (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (local.get $u)) (f32x4.mul (local.get $v) (local.get $v))) (f32x4.mul (local.get $n) (local.get $n))) (f32x4.mul (local.get $at) (local.get $at)))) (i32.shr_u (local.get $k) (i32.const 2)))))
        (br_if $four (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (i32.const 96))))
      (local.set $near (i32.and (local.get $on) (i32.xor (i32.shl (local.get $near) (i32.const 1)) (i32.const -1))))))
    (if (local.get $near) (then (loop $other (block $next
      (local.set $o (i32.ctz (local.get $near))) (local.set $near (i32.and (local.get $near) (i32.sub (local.get $near) (i32.const 1)))) (local.set $k (call $mover (local.get $o)))
      ;; a corner whose ball is more than 0.1 from the ball that holds the other thing is left alone
      (local.set $lim (f32x4.splat (f32.add (f32.add (f32.load offset=12 (local.get $k)) (local.get $e)) (f32.const 0.1))))
      (local.set $u (f32x4.sub (local.get $x0) (v128.load32_splat (local.get $k)))) (local.set $v (f32x4.sub (local.get $y0) (v128.load32_splat offset=4 (local.get $k)))) (local.set $n (f32x4.sub (local.get $z0) (v128.load32_splat offset=8 (local.get $k))))
      (local.set $bits (i32x4.bitmask (f32x4.gt (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (local.get $u)) (f32x4.mul (local.get $v) (local.get $v))) (f32x4.mul (local.get $n) (local.get $n)))) (local.get $lim))))
      (local.set $u (f32x4.sub (local.get $x1) (v128.load32_splat (local.get $k)))) (local.set $v (f32x4.sub (local.get $y1) (v128.load32_splat offset=4 (local.get $k)))) (local.set $n (f32x4.sub (local.get $z1) (v128.load32_splat offset=8 (local.get $k))))
      (local.set $bits (i32.or (local.get $bits) (i32.shl (i32x4.bitmask (f32x4.gt (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (local.get $u)) (f32x4.mul (local.get $v) (local.get $v))) (f32x4.mul (local.get $n) (local.get $n)))) (local.get $lim))) (i32.const 4))))
      (br_if $next (i32.eqz (local.tee $bits (i32.and (i32.xor (local.get $bits) (i32.const 255)) (local.get $corners)))))
      (local.set $u (f32x4.sub (call $meet_from (local.get $k) (local.get $x0) (local.get $y0) (local.get $z0)) (local.get $e4))) (local.set $t (i32x4.bitmask (f32x4.lt (local.get $u) (local.get $few))))
      (if (i32.gt_u (local.get $bits) (i32.const 15)) (then (local.set $v (f32x4.sub (call $meet_from (local.get $k) (local.get $x1) (local.get $y1) (local.get $z1)) (local.get $e4))) (local.set $t (i32.or (local.get $t) (i32.shl (i32x4.bitmask (f32x4.lt (local.get $v) (local.get $few))) (i32.const 4))))))
      (br_if $next (i32.eqz (local.tee $bits (i32.and (local.get $bits) (local.get $t)))))
      (i32.store (local.get $end) (i32.add (local.get $o) (i32.const 64))) (i32.store offset=4 (local.get $end) (local.get $bits)) (v128.store offset=16 (local.get $end) (local.get $u)) (v128.store offset=32 (local.get $end) (local.get $v))
      (local.set $end (i32.add (local.get $end) (i32.const 48))) (local.set $all (i32.or (local.get $all) (local.get $bits))))
      (br_if $other (local.get $near)))))
    ;; corner by corner what touches
    (if (local.get $all) (then (loop $corner
      (local.set $s (i32.ctz (local.get $all))) (local.set $all (i32.and (local.get $all) (i32.sub (local.get $all) (i32.const 1)))) (local.set $k (i32.shl (local.get $s) (i32.const 2)))
      (local.set $at (v128.load32_lane offset=0x1d040 2 (local.get $k) (v128.load32_lane offset=0x1d020 1 (local.get $k) (v128.load32_zero offset=0x1d000 (local.get $k)))))
      (local.set $t (i32.const 0x1d200))
      (loop $touch
        (if (i32.and (i32.shr_u (i32.load offset=4 (local.get $t)) (local.get $s)) (i32.const 1)) (then
          (local.set $w (i32.load (local.get $t))) (local.set $o (i32.const 0)) (local.set $bounce (f32.load offset=192 (local.get $m))) (local.set $rub (f32.load offset=196 (local.get $m)))
          (if (i32.lt_u (local.get $w) (i32.const 16))
            (then (local.set $n (call $meet_off (local.get $w))))
            (else (if (i32.lt_u (local.get $w) (i32.const 64))
              (then (local.set $n (call $part_way (i32.add (i32.const 0x700) (i32.shl (local.get $w) (i32.const 5))) (local.get $at))))
              (else (local.set $o (i32.sub (local.get $w) (i32.const 64))) (local.set $k (call $mover (local.get $o))) (local.set $n (call $meet_way (local.get $o) (local.get $k) (local.get $at)))
                (local.set $bounce (call $mn (local.get $bounce) (f32.load offset=192 (local.get $k)))) (local.set $rub (f32.sqrt (f32.mul (local.get $rub) (f32.load offset=196 (local.get $k)))))))))
          (call $meet_hit (local.get $b) (local.get $o) (f32x4.add (local.get $at) (f32x4.mul (local.get $n) (f32x4.neg (local.get $e4)))) (local.get $n) (f32.load offset=16 (i32.add (local.get $t) (i32.shl (local.get $s) (i32.const 2)))) (local.get $bounce) (local.get $rub))))
        (br_if $touch (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 48))) (local.get $end))))
      (br_if $corner (local.get $all)))))
    (local.set $p (i32.add (local.get $p) (i32.const 32))) (br $part))))

;; one parcel's touch goes to the pair of its piece and what it touches, place $q of the table: the ways out $n are added, and
;; the four corners farthest out are kept. $x: where it touches; $d: the gap
(func $meet_see (param $q i32) (param $x v128) (param $n v128) (param $d f32) (local $j i32) (local $p i32) (local $s v128) (local $t v128) (local $v v128)
  (local.set $j (i32.load8_u offset=0x1d000 (local.get $q)))
  (if (i32.eqz (local.get $j)) (then
    (local.set $j (i32.load (i32.const 0x414))) (if (i32.ge_u (local.get $j) (i32.const 128)) (then (return)))
    (local.set $p (i32.mul (local.get $j) (i32.const 96))) (local.set $j (i32.add (local.get $j) (i32.const 1))) (i32.store (i32.const 0x414) (local.get $j)) (i32.store8 offset=0x1d000 (local.get $q) (local.get $j))
    (v128.store offset=0x1a000 (local.get $p) (v128.const f32x4 0 0 0 9)) (local.set $v (v128.const f32x4 0 0 0 -1e9))
    (v128.store offset=0x1a010 (local.get $p) (local.get $v)) (v128.store offset=0x1a020 (local.get $p) (local.get $v)) (v128.store offset=0x1a030 (local.get $p) (local.get $v)) (v128.store offset=0x1a040 (local.get $p) (local.get $v))
    (i32.store offset=0x1a050 (local.get $p) (i32.div_u (local.get $q) (i32.const 96))) (local.set $q (i32.rem_u (local.get $q) (i32.const 96)))
    (i32.store offset=0x1a054 (local.get $p) (select (local.get $q) (i32.const 0) (i32.lt_u (local.get $q) (i32.const 64))))
    (v128.store offset=0x1e7f0 (i32.shl (local.get $j) (i32.const 4)) (v128.const f32x4 -1e9 -1e9 -1e9 -1e9))))
  (local.set $p (i32.mul (local.get $j) (i32.const 96))) (local.set $j (i32.shl (local.get $j) (i32.const 4)))
  (local.set $v (v128.load offset=0x19fa0 (local.get $p)))
  (v128.store offset=0x19fa0 (local.get $p) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (f32x4.add (local.get $v) (local.get $n)) (f32x4.pmin (local.get $v) (f32x4.splat (local.get $d)))))
  ;; the two ways along the touch: all but the greatest of the way out
  (local.set $n (f32x4.abs (local.get $n))) (local.set $s (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $x) (local.get $x))) (local.set $t (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $x) (local.get $x)))
  (if (i32.eqz (i32.and (f32.ge (f32x4.extract_lane 0 (local.get $n)) (f32x4.extract_lane 1 (local.get $n))) (f32.ge (f32x4.extract_lane 0 (local.get $n)) (f32x4.extract_lane 2 (local.get $n))))) (then
    (if (i32.eqz (f32.ge (f32x4.extract_lane 1 (local.get $n)) (f32x4.extract_lane 2 (local.get $n)))) (then (local.set $t (local.get $s))))
    (local.set $s (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $x) (local.get $x)))))
  ;; s + t, s - t, t - s, -s - t
  (local.set $s (f32x4.add (v128.xor (local.get $s) (v128.const i32x4 0 0 0x80000000 0x80000000)) (v128.xor (local.get $t) (v128.const i32x4 0 0x80000000 0 0x80000000))))
  (local.set $v (v128.load offset=0x1e7f0 (local.get $j))) (local.set $t (f32x4.gt (local.get $s) (local.get $v)))
  (if (local.tee $q (i32x4.bitmask (local.get $t))) (then
    (v128.store offset=0x1e7f0 (local.get $j) (v128.bitselect (local.get $s) (local.get $v) (local.get $t)))
    (if (i32.and (local.get $q) (i32.const 1)) (then (v128.store offset=0x19fb0 (local.get $p) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 16 17 18 19 (local.get $x) (local.get $s)))))
    (if (i32.and (local.get $q) (i32.const 2)) (then (v128.store offset=0x19fc0 (local.get $p) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 20 21 22 23 (local.get $x) (local.get $s)))))
    (if (i32.and (local.get $q) (i32.const 4)) (then (v128.store offset=0x19fd0 (local.get $p) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 24 25 26 27 (local.get $x) (local.get $s)))))
    (if (i32.and (local.get $q) (i32.const 8)) (then (v128.store offset=0x19fe0 (local.get $p) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (local.get $x) (local.get $s))))))))

;; four parcels of which some are near something, from parcel $i on: those of $bits are ice. $x $y $z their places, $cell their cells
(func $meet_four (param $i i32) (param $bits i32) (param $x v128) (param $y v128) (param $z v128) (param $cell v128)
  (local $l i32) (local $m i32) (local $c i32) (local $w i32) (local $t i32) (local $o i32) (local $k i32) (local $q i32) (local $row i32) (local $seen i32) (local $d f32) (local $at v128) (local $u v128) (local $v v128) (local $n v128) (local $rp v128) (local $back v128) (local $few v128)
  (local.set $rp (v128.load32_splat (i32.const 0x470))) (local.set $back (f32x4.neg (local.get $rp))) (local.set $few (v128.const f32x4 0.04 0.04 0.04 0.04)) (v128.store (i32.const 0x1f000) (local.get $cell))
  (loop $parcel
    (local.set $t (i32.ctz (local.get $bits))) (local.set $bits (i32.and (local.get $bits) (i32.sub (local.get $bits) (i32.const 1)))) (local.set $k (i32.add (local.get $i) (local.get $t))) (local.set $t (i32.shl (local.get $t) (i32.const 2)))
    (local.set $l (i32.load8_u offset=0x5ec640 (local.get $k))) (local.set $at (v128.and (v128.load offset=0x214000 (i32.shl (local.get $k) (i32.const 4))) (v128.const i32x4 -1 -1 -1 0))) (local.set $c (i32.load offset=0x1f000 (local.get $t)))
    (local.set $row (i32.mul (local.get $l) (i32.const 96))) (local.set $m (i32.add (i32.const 0x8000) (i32.shl (local.get $row) (i32.const 2))))
    (if (i32.eqz (i32.load offset=228 (local.get $m))) (then
      ;; the walls, the low one and the high one of each axis
      (local.set $u (f32x4.sub (f32x4.sub (local.get $at) (v128.const f32x4 2 2 2 2)) (local.get $rp))) (local.set $v (f32x4.sub (f32x4.sub (v128.load (i32.const 0x1f020)) (local.get $at)) (local.get $rp)))
      (local.set $n (i16x8.narrow_i32x4_s (f32x4.lt (local.get $u) (local.get $few)) (f32x4.lt (local.get $v) (local.get $few))))
      (local.set $w (i32.and (i16x8.bitmask (i8x16.shuffle 0 1 8 9 2 3 10 11 4 5 12 13 6 7 14 15 (local.get $n) (local.get $n))) (i32.and (i32.load (i32.const 0x464)) (i32.const 63))))
      (if (local.get $w) (then
        (v128.store (i32.const 0x1f030) (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $u) (local.get $v))) (v128.store (i32.const 0x1f040) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $u) (local.get $v)))
        (loop $wall
          (local.set $k (i32.ctz (local.get $w))) (local.set $n (call $meet_off (local.get $k)))
          (call $meet_see (i32.add (local.get $row) (i32.add (local.get $k) (i32.const 64))) (f32x4.add (local.get $at) (f32x4.mul (local.get $n) (local.get $back))) (local.get $n) (f32.load offset=0x1f030 (i32.shl (local.get $k) (i32.const 2))))
          (br_if $wall (local.tee $w (i32.and (local.get $w) (i32.sub (local.get $w) (i32.const 1))))))))
      ;; the still solids: once for the four, then those that this one touches
      (if (i32.and (i32.load8_u offset=0x0ab5040 (local.get $c)) (i32.const 1)) (then
        (if (i32.eqz (local.get $seen)) (then
          (local.set $seen (i32.const 1)) (local.set $u (v128.const i64x2 0 0)) (local.set $o (i32.load (i32.const 0x41c))) (local.set $k (i32.const 0)) (local.set $q (i32.const 0x900))
          (block $end (loop $solid (br_if $end (i32.ge_u (local.get $k) (local.get $o)))
            (local.set $v (f32x4.sub (call $meet_gap (local.get $q) (i32.add (local.get $q) (i32.const 32)) (local.get $x) (local.get $y) (local.get $z)) (local.get $rp))) (v128.store offset=0x1f100 (i32.shl (local.get $k) (i32.const 4)) (local.get $v))
            (local.set $u (v128.or (local.get $u) (v128.and (f32x4.lt (local.get $v) (local.get $few)) (i32x4.splat (i32.shl (i32.const 1) (local.get $k)))))) (local.set $q (i32.add (local.get $q) (i32.const 32))) (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $solid)))
          (v128.store (i32.const 0x1f010) (local.get $u))))
        (local.set $w (i32.load offset=0x1f010 (local.get $t)))
        (if (local.get $w) (then (loop $touch
          (local.set $k (i32.ctz (local.get $w))) (local.set $n (call $part_way (i32.add (i32.const 0x900) (i32.shl (local.get $k) (i32.const 5))) (local.get $at)))
          (call $meet_see (i32.add (local.get $row) (i32.add (local.get $k) (i32.const 72))) (f32x4.add (local.get $at) (f32x4.mul (local.get $n) (local.get $back))) (local.get $n) (f32.load offset=0x1f100 (i32.add (i32.shl (local.get $k) (i32.const 4)) (local.get $t))))
          (br_if $touch (local.tee $w (i32.and (local.get $w) (i32.sub (local.get $w) (i32.const 1))))))))))))
    ;; the things that the cell is near, one name or two: the first stands in the low byte
    (local.set $w (i32.load16_u offset=0x0b75540 (i32.shl (local.get $c) (i32.const 1))))
    (block $end (loop $name (br_if $end (i32.eqz (local.get $w)))
      (local.set $o (i32.and (local.get $w) (i32.const 255))) (local.set $w (i32.shr_u (local.get $w) (i32.const 8)))
      (local.set $k (i32.add (i32.const 0x8000) (i32.mul (local.get $o) (i32.const 384)))) (br_if $name (i32.or (i32.eqz (i32.load offset=224 (local.get $k))) (i32.eq (i32.load offset=236 (local.get $k)) (local.get $l))))
      (local.set $q (i32.shl (local.get $o) (i32.const 5)))
      (if (i32.ne (i32.load offset=0x1f210 (local.get $q)) (local.get $i)) (then
        (i32.store offset=0x1f210 (local.get $q) (local.get $i)) (v128.store offset=0x1f200 (local.get $q) (f32x4.sub (call $meet_from (local.get $k) (local.get $x) (local.get $y) (local.get $z)) (local.get $rp)))))
      (local.set $d (f32.load offset=0x1f200 (i32.add (local.get $q) (local.get $t)))) (br_if $name (i32.eqz (f32.lt (local.get $d) (f32.const 0.04))))
      (local.set $n (call $meet_way (local.get $o) (local.get $k) (local.get $at)))
      (call $meet_see (i32.add (local.get $row) (local.get $o)) (f32x4.add (local.get $at) (f32x4.mul (local.get $n) (local.get $back))) (local.get $n) (local.get $d))
      (br $name)))
    ;; an earlier piece holds this cell: the way out is to where it is not
    (local.set $o (i32.load8_u offset=0x0b152c0 (local.get $c)))
    (if (i32.lt_u (i32.sub (local.get $o) (i32.const 1)) (i32.sub (local.get $l) (i32.const 1))) (then
      (local.set $k (i32.load (i32.const 0x450))) (local.set $q (i32.load (i32.const 0x45c)))
      (local.set $n (f32x4.convert_i32x4_s (i32x4.replace_lane 2 (i32x4.replace_lane 1 (i32x4.replace_lane 0 (v128.const i64x2 0 0)
        (i32.sub (i32.eq (i32.load8_u offset=0x0b152bf (local.get $c)) (local.get $o)) (i32.eq (i32.load8_u offset=0x0b152c1 (local.get $c)) (local.get $o))))
        (i32.sub (i32.eq (i32.load8_u offset=0x0b152c0 (i32.sub (local.get $c) (local.get $k))) (local.get $o)) (i32.eq (i32.load8_u offset=0x0b152c0 (i32.add (local.get $c) (local.get $k))) (local.get $o))))
        (i32.sub (i32.eq (i32.load8_u offset=0x0b152c0 (i32.sub (local.get $c) (local.get $q))) (local.get $o)) (i32.eq (i32.load8_u offset=0x0b152c0 (i32.add (local.get $c) (local.get $q))) (local.get $o))))))
      (local.set $d (call $len3 (local.get $n)))
      (if (f32.eq (local.get $d) (f32.const 0)) (then (local.set $n (call $xyz (f32x4.sub (v128.load (local.get $m)) (v128.load (call $mover (local.get $o)))))) (local.set $d (call $mx (call $len3 (local.get $n)) (f32.const 1e-3)))))
      (call $meet_see (i32.add (local.get $row) (local.get $o)) (local.get $at) (f32x4.mul (local.get $n) (f32x4.splat (f32.div (f32.const 1) (local.get $d)))) (f32.const -0.15))))
    (br_if $parcel (local.get $bits))))

;; the ice: sixteen parcels at a glance, then four at once. Those far from everything ask for no more
(func $meet_ice
  (local $i i32) (local $n i32) (local $bits i32) (local $four i32) (local $tail i32) (local $near i32) (local $p i32) (local $c0 i32) (local $c1 i32) (local $c2 i32) (local $c3 i32) (local $closed i32) (local $l f32)
  (local $x v128) (local $y v128) (local $z v128) (local $a v128) (local $b v128) (local $cell v128) (local $two v128) (local $one v128) (local $none v128) (local $nx v128) (local $sz v128) (local $big v128) (local $low v128)
  (local $lx v128) (local $ly v128) (local $lz v128) (local $hx v128) (local $hy v128) (local $hz v128)
  (loop $clear (v128.store offset=0x1d000 (local.get $p) (local.get $none)) (br_if $clear (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 16))) (i32.const 0x1800))))
  (local.set $p (i32.const 0)) (loop $clear (i32.store offset=0x1f210 (local.get $p) (i32.const -1)) (br_if $clear (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (i32.const 800))))
  (local.set $a (f32x4.sub (f32x4.convert_i32x4_s (v128.load (i32.const 0x450))) (v128.const f32x4 2 2 2 2))) (v128.store (i32.const 0x1f020) (local.get $a))
  ;; a little more than what touches a wall; an open side is far away
  (local.set $l (f32.add (f32.load (i32.const 0x470)) (f32.const 0.05))) (local.set $closed (i32.load (i32.const 0x464)))
  (local.set $lx (f32x4.splat (select (f32.add (f32.const 2) (local.get $l)) (f32.const -1e9) (i32.and (local.get $closed) (i32.const 1))))) (local.set $hx (f32x4.splat (select (f32.sub (f32x4.extract_lane 0 (local.get $a)) (local.get $l)) (f32.const 1e9) (i32.and (local.get $closed) (i32.const 2)))))
  (local.set $ly (f32x4.splat (select (f32.add (f32.const 2) (local.get $l)) (f32.const -1e9) (i32.and (local.get $closed) (i32.const 4))))) (local.set $hy (f32x4.splat (select (f32.sub (f32x4.extract_lane 1 (local.get $a)) (local.get $l)) (f32.const 1e9) (i32.and (local.get $closed) (i32.const 8)))))
  (local.set $lz (f32x4.splat (select (f32.add (f32.const 2) (local.get $l)) (f32.const -1e9) (i32.and (local.get $closed) (i32.const 16))))) (local.set $hz (f32x4.splat (select (f32.sub (f32x4.extract_lane 2 (local.get $a)) (local.get $l)) (f32.const 1e9) (i32.and (local.get $closed) (i32.const 32)))))
  (local.set $n (i32.load (i32.const 0x400))) (local.set $two (i8x16.splat (i32.const 2))) (local.set $one (i8x16.splat (i32.const 1))) (local.set $nx (f32x4.splat (f32.convert_i32_u (i32.load (i32.const 0x450))))) (local.set $sz (f32x4.splat (f32.convert_i32_u (i32.load (i32.const 0x45c))))) (local.set $big (v128.const f32x4 0x1p23 0x1p23 0x1p23 0x1p23)) (local.set $low (v128.const i32x4 0x3ffff 0x3ffff 0x3ffff 0x3ffff))
  (block $done (loop $sixteen (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
    (local.set $bits (i8x16.bitmask (v128.andnot (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (local.get $two)) (i8x16.eq (v128.load offset=0x5ec640 (local.get $i)) (local.get $none)))))
    (if (local.get $bits) (then
      (local.set $tail (i32.lt_s (i32.sub (local.get $n) (local.get $i)) (i32.const 16)))
      (if (local.get $tail) (then (local.set $bits (i32.and (local.get $bits) (i32.sub (i32.shl (i32.const 1) (i32.sub (local.get $n) (local.get $i))) (i32.const 1))))))
      (local.set $four (local.get $i))
      (loop $fours
        (if (i32.and (local.get $bits) (i32.const 15)) (then
          (local.set $p (i32.shl (local.get $four) (i32.const 4)))
          (local.set $a (v128.load offset=0x214000 (local.get $p))) (local.set $b (v128.load offset=0x214010 (local.get $p))) (local.set $y (v128.load offset=0x214020 (local.get $p))) (local.set $z (v128.load offset=0x214030 (local.get $p)))
          (local.set $x (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a) (local.get $b))) (local.set $a (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a) (local.get $b)))
          (local.set $b (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $y) (local.get $z))) (local.set $z (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $y) (local.get $z)))
          (local.set $y (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $b))) (local.set $x (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $b))) (local.set $z (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $z)))
          ;; their cells: a whole number under 2^23 stands in the low bits of its sum with 2^23. No cell is 2^18 or more; a place
          ;; that is no number counts as cell 0
          (local.set $cell (v128.and (f32x4.add (f32x4.add (f32x4.add (f32x4.floor (local.get $x)) (f32x4.mul (local.get $nx) (f32x4.floor (local.get $y)))) (f32x4.mul (local.get $sz) (f32x4.floor (local.get $z)))) (local.get $big)) (local.get $low)))
          ;; at a wall, in a cell that an earlier piece holds, near a thing or near a still solid. Behind the last parcel no cell is looked up
          (local.set $near (local.get $tail))
          (if (i32.eqz (local.get $tail)) (then
            (local.set $c0 (i32x4.extract_lane 0 (local.get $cell))) (local.set $c1 (i32x4.extract_lane 1 (local.get $cell))) (local.set $c2 (i32x4.extract_lane 2 (local.get $cell))) (local.set $c3 (i32x4.extract_lane 3 (local.get $cell)))
            (local.set $near (i32.or (i32.or
              (v128.any_true (v128.or (v128.or (v128.or (v128.or (f32x4.lt (local.get $x) (local.get $lx)) (f32x4.gt (local.get $x) (local.get $hx))) (v128.or (f32x4.lt (local.get $y) (local.get $ly)) (f32x4.gt (local.get $y) (local.get $hy)))) (v128.or (f32x4.lt (local.get $z) (local.get $lz)) (f32x4.gt (local.get $z) (local.get $hz))))
                (i8x16.sub_sat_u (i8x16.sub (v128.load32_zero offset=0x5ec640 (local.get $four)) (local.get $one)) (i8x16.sub
                  (v128.load8_lane offset=0x0b152c0 3 (local.get $c3) (v128.load8_lane offset=0x0b152c0 2 (local.get $c2) (v128.load8_lane offset=0x0b152c0 1 (local.get $c1) (v128.load8_lane offset=0x0b152c0 0 (local.get $c0) (local.get $none))))) (local.get $one)))))
              (i32.or (i32.or (i32.load16_u offset=0x0b75540 (i32.shl (local.get $c0) (i32.const 1))) (i32.load16_u offset=0x0b75540 (i32.shl (local.get $c1) (i32.const 1)))) (i32.or (i32.load16_u offset=0x0b75540 (i32.shl (local.get $c2) (i32.const 1))) (i32.load16_u offset=0x0b75540 (i32.shl (local.get $c3) (i32.const 1))))))
              (i32.and (i32.or (i32.or (i32.load8_u offset=0x0ab5040 (local.get $c0)) (i32.load8_u offset=0x0ab5040 (local.get $c1))) (i32.or (i32.load8_u offset=0x0ab5040 (local.get $c2)) (i32.load8_u offset=0x0ab5040 (local.get $c3)))) (i32.const 1))))))
          (if (local.get $near) (then (call $meet_four (local.get $four) (i32.and (local.get $bits) (i32.const 15)) (local.get $x) (local.get $y) (local.get $z) (local.get $cell))))))
        (local.set $four (i32.add (local.get $four) (i32.const 4)))
        (br_if $fours (local.tee $bits (i32.shr_u (local.get $bits) (i32.const 4)))))))
    (local.set $i (i32.add (local.get $i) (i32.const 16))) (br $sixteen))))

;; each pair's corners become meetings, but not two within half a cell
(func $meet_corners (local $p i32) (local $e i32) (local $q i32) (local $r i32) (local $a i32) (local $b i32) (local $x v128) (local $n v128) (local $l f32) (local $bounce f32) (local $rub f32)
  (local.set $p (i32.const 0x1a000)) (local.set $e (i32.add (local.get $p) (i32.mul (i32.load (i32.const 0x414)) (i32.const 96))))
  (block $end (loop $pair (br_if $end (i32.ge_u (local.get $p) (local.get $e))) (block $next
    (local.set $n (v128.load (local.get $p))) (local.set $l (call $len3 (local.get $n))) (br_if $next (f32.lt (local.get $l) (f32.const 1e-3)))
    (local.set $n (call $scale3 (local.get $n) (f32.div (f32.const 1) (local.get $l)))) (local.set $a (call $mover (i32.load offset=80 (local.get $p)))) (local.set $b (call $mover (i32.load offset=84 (local.get $p))))
    (local.set $bounce (f32.load offset=192 (local.get $a))) (local.set $rub (f32.load offset=196 (local.get $a)))
    (if (i32.load offset=84 (local.get $p)) (then (local.set $bounce (call $mn (local.get $bounce) (f32.load offset=192 (local.get $b)))) (local.set $rub (f32.sqrt (f32.mul (local.get $rub) (f32.load offset=196 (local.get $b)))))))
    (local.set $q (i32.const 16))
    (loop $corner
      (local.set $x (v128.load (i32.add (local.get $p) (local.get $q)))) (local.set $r (i32.const 16))
      (block $close
        (block $alone (loop $before (br_if $alone (i32.ge_u (local.get $r) (local.get $q)))
          (br_if $close (f32.lt (call $len3 (f32x4.sub (v128.load (i32.add (local.get $p) (local.get $r))) (local.get $x))) (f32.const 0.5)))
          (local.set $r (i32.add (local.get $r) (i32.const 16))) (br $before)))
        (call $meet_hit (i32.load offset=80 (local.get $p)) (i32.load offset=84 (local.get $p)) (local.get $x) (local.get $n) (f32.load offset=12 (local.get $p)) (local.get $bounce) (local.get $rub)))
      (br_if $corner (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 16))) (i32.const 80)))))
    (local.set $p (i32.add (local.get $p) (i32.const 96))) (br $pair))))

;; call 1: both lists are emptied; then the loose things, one by one in the order of their numbers, then the ice
(func $c_meet (local $b i32) (local $m i32) (local $p i32) (local $t i32) (local $on i32) (local $balls i32) (local $loose i32) (local $bit i32)
  (i32.store (i32.const 0x410) (i32.const 0)) (i32.store (i32.const 0x414) (i32.const 0)) (local.set $m (i32.const 0x8180)) (local.set $bit (i32.const 2))
  ;; the things that are there, the loose ones among them and the loose balls, a bit each; their middles and the balls that hold them
  (loop $things
    (if (i32.load offset=224 (local.get $m)) (then
      (local.set $on (i32.or (local.get $on) (local.get $bit))) (f32.store offset=0x1d080 (local.get $t) (f32.load (local.get $m))) (f32.store offset=0x1d0e0 (local.get $t) (f32.load offset=4 (local.get $m))) (f32.store offset=0x1d140 (local.get $t) (f32.load offset=8 (local.get $m)))
      (f32.store offset=0x1d1a0 (local.get $t) (call $mx (f32.load offset=12 (local.get $m)) (f32.const 0)))
      (if (i32.eqz (i32.load offset=228 (local.get $m))) (then
        (local.set $loose (i32.or (local.get $loose) (local.get $bit))) (local.set $p (call $meet_first (local.get $m)))
        (if (i32.and (i32.eq (i32.load (i32.sub (local.get $p) (i32.const 16))) (i32.const 1)) (i32.eqz (i32.load offset=12 (local.get $p)))) (then (local.set $balls (i32.or (local.get $balls) (local.get $bit)))))))))
    (local.set $bit (i32.shl (local.get $bit) (i32.const 1))) (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $things (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 4))) (i32.const 96))))
  (if (local.get $loose) (then (loop $each
    (local.set $b (i32.ctz (local.get $loose))) (local.set $loose (i32.and (local.get $loose) (i32.sub (local.get $loose) (i32.const 1))))
    (call $meet_thing (local.get $b) (call $mover (local.get $b)) (i32.and (local.get $on) (i32.xor (i32.shl (i32.const 1) (local.get $b)) (i32.const -1))) (local.get $balls)) (br_if $each (local.get $loose)))))
  (if (i32.load (i32.const 0x420)) (then (call $meet_ice) (call $meet_corners))))
