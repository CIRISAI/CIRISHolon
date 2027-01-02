;; =====================================================================================================
;; 30_pieces.wat -- tier S8a, call 0, how the pieces of ice move, and the pull.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   A piece of ice is a crowd of frozen parcels that move as one body. At the start of every step this call asks the
;;   parcels of each piece how many they are, where they are and how they go, and from that it finds what the piece
;;   weighs, where its middle is, how fast it goes and how fast it spins. A thing that is frozen into a piece is
;;   weighed with it and goes along with it. Then each thing and each piece that goes by itself is pulled for one
;;   step, down or to the middle of a planet.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): ice grows, melts, breaks and joins, so a piece has other parcels from
;;   step to step, and its motion is read from them anew each time. The gate P3 holds its bits and P4 what it changed.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly. $c_pieces
;;   counts the parcels of each piece, the ice of all pieces together and the steam in whole numbers.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 0; B1 (the order of a sum), B4 (the record of a mover), B5 (the pull).
;; REFEREE. holon-splash-ref/src/ice.rs, `Splash::pieces` and `turn_back`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: nice (the parcels of all pieces, without loose ice) and nsteam; in pk a 0 at the sixteen places after
;;   the last parcel; in mv, of a piece, its place, speed, spin, mass, one over its mass and its inertia, that it is
;;   there, its root, its parcels and the seconds till it can break again, of a thing its speed, spin and root, and
;;   the whole record of a name of ice that has no parcel.
;;   Reads: n, v0, rp, px, pv, pk, pl, mv; and through $pull_at gs and pull0 to pull3.
;;   Working room, 0x1d000 to 0x20400, set to 0 first. The sums of piece b are 128 bytes at 0x1d000 + 128 b, f64 two
;;   by two, where x y z is a parcel's place and u v w its speed: 0 x y, 16 z w, 32 u v, 48 xx yy, 64 xy yz, 80 xz zz,
;;   96 xv less yu and yw less zv, 112 zu less xw, and at 120 how many parcels, an i32. The things in it go into all
;;   of these but the count. What they hold of their own is 80 bytes at 0x1f000 + 80 b, f64: 0 their tables added,
;;   xx yy zz xy xz yz, 48 the table of each by its spin, added, x y z. The last 8 stay 0.
;;   Byte 268 of a piece, the last lane of the push on it, holds from the second pass to the third what the things in
;;   it weigh, counted in parcels. It is 0 before and after.
;;
;; CALLS.     $mx, $tab, $dot3, $scale3, $mover, $xyz, $pull_at, $speed_at (10_sums.wat); $crack_blank (62_crack.wat).
;; CALLED BY. 99_calls.wat: $c_pieces.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (spin_sums, frozen_in_speed, forgotten).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Five passes in this order: the parcels, the things frozen in, the pieces, the pull, and last what is frozen in
;;   takes the speed of its spot and the spin of its piece, which has had its pull by then.
;;   A sum over a piece is of f64 from 0, over its parcels in the order of their numbers, then over the things in it
;;   in the order of theirs. The sums at hand are one piece's and are put back before another's are taken up.
;;   What a thing weighs goes into these sums as an f64, and into byte 268 as an f32.
;;   Place, speed and table are worked out in f64 and cut to f32 as they are stored. The new spin needs the old one
;;   and the new table: the old one is read, the table is stored, the new spin last.
;;   Of a piece that stands fast x, y, z and the count alone are good, and nothing else of its sums is read.
;;   The 0 after the last parcel is written before the scan, which takes sixteen parcels at once.
;;   A name that has parcels is a piece, whatever its record held before. One that has none is made blank.
;;   A thing whose piece has no parcel left is its own root again before the pieces are worked out.
;;   The pull and the last pass keep the last lanes of a speed and a spin, which are one over the mass and the mass.
;;
;; CONSTANTS. 300 cells a second and 60 radians a second: after the pull nothing that goes by itself moves or spins
;;   faster. 0.3 a second: the share of its spin that it loses. 4 and 6: a parcel's own inertia is its mass times four
;;   squares of its radius over six, that of a cube two radii wide.
;; =====================================================================================================

;; one entry of a thing's table in the world: the turn's rows at $a and $b, the inertia of its own axes at $k
(func $pieces_entry (param $a i32) (param $b i32) (param $k i32) (result f64) (local $q v128)
  (local.set $q (f64x2.mul (f64x2.mul (f64x2.promote_low_f32x4 (v128.load64_zero (local.get $a))) (f64x2.promote_low_f32x4 (v128.load64_zero (local.get $b)))) (f64x2.promote_low_f32x4 (v128.load64_zero (local.get $k)))))
  (f64.add (f64.add (f64.add (f64.const 0) (f64x2.extract_lane 0 (local.get $q))) (f64x2.extract_lane 1 (local.get $q)))
    (f64.mul (f64.mul (f64.promote_f32 (f32.load offset=8 (local.get $a))) (f64.promote_f32 (f32.load offset=8 (local.get $b)))) (f64.promote_f32 (f32.load offset=8 (local.get $k))))))
;; the thing at $m, as heavy as $k parcels, joins what the piece at $s holds, and its own table and spin go to $g
(func $pieces_thing (param $m i32) (param $k f64) (param $s i32) (param $g i32)
  (local $w v128) (local $xy v128) (local $yz v128) (local $uv v128) (local $vw v128) (local $z v128) (local $r i32) (local $i i32) (local $x f64) (local $y f64) (local $xx f64) (local $yy f64) (local $zz f64) (local $sx f64) (local $sy f64) (local $sz f64)
  (local.set $w (f64x2.splat (local.get $k))) (local.set $xy (f64x2.promote_low_f32x4 (v128.load64_zero (local.get $m)))) (local.set $yz (f64x2.promote_low_f32x4 (v128.load64_zero offset=4 (local.get $m))))
  (local.set $uv (f64x2.promote_low_f32x4 (v128.load64_zero offset=16 (local.get $m)))) (local.set $vw (f64x2.promote_low_f32x4 (v128.load64_zero offset=20 (local.get $m)))) (local.set $z (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $yz) (local.get $yz)))
  (v128.store (local.get $s) (f64x2.add (v128.load (local.get $s)) (f64x2.mul (local.get $w) (local.get $xy)))) (v128.store offset=16 (local.get $s) (f64x2.add (v128.load offset=16 (local.get $s)) (f64x2.mul (local.get $w) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $yz) (local.get $vw)))))
  (v128.store offset=32 (local.get $s) (f64x2.add (v128.load offset=32 (local.get $s)) (f64x2.mul (local.get $w) (local.get $uv)))) (v128.store offset=48 (local.get $s) (f64x2.add (v128.load offset=48 (local.get $s)) (f64x2.mul (local.get $w) (f64x2.mul (local.get $xy) (local.get $xy)))))
  (v128.store offset=64 (local.get $s) (f64x2.add (v128.load offset=64 (local.get $s)) (f64x2.mul (local.get $w) (f64x2.mul (local.get $xy) (local.get $yz)))))
  (v128.store offset=80 (local.get $s) (f64x2.add (v128.load offset=80 (local.get $s)) (f64x2.mul (local.get $w) (f64x2.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $xy) (local.get $z)) (local.get $z)))))
  (v128.store offset=96 (local.get $s) (f64x2.add (v128.load offset=96 (local.get $s)) (f64x2.mul (local.get $w) (f64x2.sub (f64x2.mul (local.get $xy) (local.get $vw)) (f64x2.mul (local.get $yz) (local.get $uv))))))
  (f64.store offset=112 (local.get $s) (f64.add (f64.load offset=112 (local.get $s)) (f64.mul (local.get $k) (f64.sub (f64.mul (f64x2.extract_lane 0 (local.get $z)) (f64x2.extract_lane 0 (local.get $uv))) (f64.mul (f64x2.extract_lane 0 (local.get $xy)) (f64x2.extract_lane 1 (local.get $vw)))))))
  ;; its own table, turned into the world
  (local.set $r (i32.add (local.get $m) (i32.const 64))) (local.set $i (i32.add (local.get $m) (i32.const 160)))
  (local.set $xx (call $pieces_entry (local.get $r) (local.get $r) (local.get $i))) (local.set $yy (call $pieces_entry (i32.add (local.get $r) (i32.const 16)) (i32.add (local.get $r) (i32.const 16)) (local.get $i)))
  (local.set $zz (call $pieces_entry (i32.add (local.get $r) (i32.const 32)) (i32.add (local.get $r) (i32.const 32)) (local.get $i))) (local.set $x (call $pieces_entry (local.get $r) (i32.add (local.get $r) (i32.const 16)) (local.get $i)))
  (local.set $y (call $pieces_entry (local.get $r) (i32.add (local.get $r) (i32.const 32)) (local.get $i))) (local.set $k (call $pieces_entry (i32.add (local.get $r) (i32.const 16)) (i32.add (local.get $r) (i32.const 32)) (local.get $i)))
  (local.set $sx (f64.promote_f32 (f32.load offset=32 (local.get $m)))) (local.set $sy (f64.promote_f32 (f32.load offset=36 (local.get $m)))) (local.set $sz (f64.promote_f32 (f32.load offset=40 (local.get $m))))
  ;; $x is xy, $y is xz, $k is yz now
  (f64.store (local.get $g) (f64.add (f64.load (local.get $g)) (local.get $xx))) (f64.store offset=8 (local.get $g) (f64.add (f64.load offset=8 (local.get $g)) (local.get $yy))) (f64.store offset=16 (local.get $g) (f64.add (f64.load offset=16 (local.get $g)) (local.get $zz)))
  (f64.store offset=24 (local.get $g) (f64.add (f64.load offset=24 (local.get $g)) (local.get $x))) (f64.store offset=32 (local.get $g) (f64.add (f64.load offset=32 (local.get $g)) (local.get $y))) (f64.store offset=40 (local.get $g) (f64.add (f64.load offset=40 (local.get $g)) (local.get $k)))
  (f64.store offset=48 (local.get $g) (f64.add (f64.load offset=48 (local.get $g)) (f64.add (f64.add (f64.mul (local.get $xx) (local.get $sx)) (f64.mul (local.get $x) (local.get $sy))) (f64.mul (local.get $y) (local.get $sz)))))
  (f64.store offset=56 (local.get $g) (f64.add (f64.load offset=56 (local.get $g)) (f64.add (f64.add (f64.mul (local.get $x) (local.get $sx)) (f64.mul (local.get $yy) (local.get $sy))) (f64.mul (local.get $k) (local.get $sz)))))
  (f64.store offset=64 (local.get $g) (f64.add (f64.load offset=64 (local.get $g)) (f64.add (f64.add (f64.mul (local.get $y) (local.get $sx)) (f64.mul (local.get $k) (local.get $sy))) (f64.mul (local.get $zz) (local.get $sz))))))

;; the piece $name at $m, from what it holds at $s and $g: its middle, its speed, and from its table and its spin how fast it turns
(func $pieces_piece (param $name i32) (param $m i32) (param $s i32) (param $g i32) (param $dt f32)
  (local $n f64) (local $k f64) (local $v0 f64) (local $o f64) (local $x f64) (local $y f64) (local $z f64) (local $u f64) (local $v f64) (local $w f64) (local $kx f64) (local $ky f64) (local $kz f64)
  (local $a f64) (local $b f64) (local $c f64) (local $d f64) (local $e f64) (local $f f64) (local $p f64) (local $q f64) (local $r f64) (local $t f32) (local $turn v128)
  (local.set $n (f64.load offset=72 (local.get $g))) (local.set $k (f64.add (local.get $n) (f64.promote_f32 (f32.load offset=268 (local.get $m))))) (f32.store offset=268 (local.get $m) (f32.const 0))
  (local.set $v0 (f64.promote_f32 (f32.load (i32.const 0x46c)))) (local.set $t (f32.demote_f64 (f64.mul (local.get $k) (local.get $v0))))
  (i32.store offset=224 (local.get $m) (i32.const 1)) (i32.store offset=236 (local.get $m) (local.get $name)) (i32.store offset=240 (local.get $m) (i32.load offset=120 (local.get $s)))
  ;; it takes bounce and grip from the stuff of the highest number among its parcels, when that is another than it had
  (if (i32.ne (i32.load offset=232 (local.get $m)) (i32.load offset=124 (local.get $s))) (then (i32.store offset=232 (local.get $m) (i32.load offset=124 (local.get $s)))
    (f32.store offset=192 (local.get $m) (f32.load offset=0x1438 (i32.shl (i32.load offset=124 (local.get $s)) (i32.const 7)))) (f32.store offset=196 (local.get $m) (f32.load offset=0x143c (i32.shl (i32.load offset=124 (local.get $s)) (i32.const 7))))))
  (f32.store offset=252 (local.get $m) (call $mx (f32.sub (f32.load offset=252 (local.get $m)) (local.get $dt)) (f32.const 0)))
  (local.set $x (f64.div (f64.load (local.get $s)) (local.get $k))) (local.set $y (f64.div (f64.load offset=8 (local.get $s)) (local.get $k))) (local.set $z (f64.div (f64.load offset=16 (local.get $s)) (local.get $k)))
  (f32.store (local.get $m) (f32.demote_f64 (local.get $x))) (f32.store offset=4 (local.get $m) (f32.demote_f64 (local.get $y))) (f32.store offset=8 (local.get $m) (f32.demote_f64 (local.get $z)))
  ;; a piece that stands fast stays where it is
  (if (i32.load offset=228 (local.get $m)) (then
    (v128.store offset=16 (local.get $m) (v128.const i64x2 0 0)) (v128.store offset=32 (local.get $m) (f32x4.replace_lane 3 (v128.const i64x2 0 0) (local.get $t)))
    (v128.store offset=112 (local.get $m) (v128.const i64x2 0 0)) (v128.store offset=128 (local.get $m) (v128.const i64x2 0 0)) (v128.store offset=144 (local.get $m) (v128.const i64x2 0 0)) (return)))
  (local.set $u (f64.div (f64.load offset=32 (local.get $s)) (local.get $k))) (local.set $v (f64.div (f64.load offset=40 (local.get $s)) (local.get $k))) (local.set $w (f64.div (f64.load offset=24 (local.get $s)) (local.get $k)))
  ;; the table about its middle; each parcel adds what a cube as wide as it has
  (local.set $kx (f64.mul (local.get $k) (local.get $x))) (local.set $ky (f64.mul (local.get $k) (local.get $y))) (local.set $kz (f64.mul (local.get $k) (local.get $z)))
  (local.set $p (f64.sub (f64.load offset=48 (local.get $s)) (f64.mul (local.get $kx) (local.get $x)))) (local.set $q (f64.sub (f64.load offset=56 (local.get $s)) (f64.mul (local.get $ky) (local.get $y)))) (local.set $r (f64.sub (f64.load offset=88 (local.get $s)) (f64.mul (local.get $kz) (local.get $z))))
  (local.set $o (f64.promote_f32 (f32.load (i32.const 0x470)))) (local.set $o (f64.mul (f64.div (f64.mul (local.get $v0) (f64.mul (f64.mul (f64.const 4) (local.get $o)) (local.get $o))) (f64.const 6)) (local.get $n)))
  (local.set $a (f64.add (f64.add (f64.mul (f64.add (local.get $q) (local.get $r)) (local.get $v0)) (local.get $o)) (f64.load (local.get $g)))) (local.set $b (f64.add (f64.add (f64.mul (f64.add (local.get $p) (local.get $r)) (local.get $v0)) (local.get $o)) (f64.load offset=8 (local.get $g))))
  (local.set $c (f64.add (f64.add (f64.mul (f64.add (local.get $p) (local.get $q)) (local.get $v0)) (local.get $o)) (f64.load offset=16 (local.get $g))))
  (local.set $d (f64.sub (f64.load offset=24 (local.get $g)) (f64.mul (f64.sub (f64.load offset=64 (local.get $s)) (f64.mul (local.get $kx) (local.get $y))) (local.get $v0))))
  (local.set $e (f64.sub (f64.load offset=32 (local.get $g)) (f64.mul (f64.sub (f64.load offset=80 (local.get $s)) (f64.mul (local.get $kx) (local.get $z))) (local.get $v0))))
  (local.set $f (f64.sub (f64.load offset=40 (local.get $g)) (f64.mul (f64.sub (f64.load offset=72 (local.get $s)) (f64.mul (local.get $ky) (local.get $z))) (local.get $v0))))
  ;; its spin, before the place of its table is needed: the parcels' own about the middle, the share each has by itself, the things'
  (local.set $turn (f32x4.replace_lane 0 (v128.const f32x4 0 0 0 0) (f32.demote_f64 (f64.add (f64.add (f64.mul
    (f64.sub (f64.load offset=104 (local.get $s)) (f64.mul (local.get $k) (f64.sub (f64.mul (local.get $y) (local.get $w)) (f64.mul (local.get $z) (local.get $v))))) (local.get $v0))
      (f64.mul (local.get $o) (f64.promote_f32 (f32.load offset=32 (local.get $m))))) (f64.load offset=48 (local.get $g))))))
  (local.set $turn (f32x4.replace_lane 1 (local.get $turn) (f32.demote_f64 (f64.add (f64.add (f64.mul
    (f64.sub (f64.load offset=112 (local.get $s)) (f64.mul (local.get $k) (f64.sub (f64.mul (local.get $z) (local.get $u)) (f64.mul (local.get $x) (local.get $w))))) (local.get $v0))
      (f64.mul (local.get $o) (f64.promote_f32 (f32.load offset=36 (local.get $m))))) (f64.load offset=56 (local.get $g))))))
  (local.set $turn (f32x4.replace_lane 2 (local.get $turn) (f32.demote_f64 (f64.add (f64.add (f64.mul
    (f64.sub (f64.load offset=96 (local.get $s)) (f64.mul (local.get $k) (f64.sub (f64.mul (local.get $x) (local.get $v)) (f64.mul (local.get $y) (local.get $u))))) (local.get $v0))
      (f64.mul (local.get $o) (f64.promote_f32 (f32.load offset=40 (local.get $m))))) (f64.load offset=64 (local.get $g))))))
  (f32.store offset=16 (local.get $m) (f32.demote_f64 (local.get $u))) (f32.store offset=20 (local.get $m) (f32.demote_f64 (local.get $v))) (f32.store offset=24 (local.get $m) (f32.demote_f64 (local.get $w))) (f32.store offset=28 (local.get $m) (f32.div (f32.const 1) (local.get $t)))
  ;; one over the table: a d e, d b f, e f c by rows
  (local.set $p (f64.sub (f64.mul (local.get $b) (local.get $c)) (f64.mul (local.get $f) (local.get $f)))) (local.set $q (f64.sub (f64.mul (local.get $e) (local.get $f)) (f64.mul (local.get $d) (local.get $c)))) (local.set $r (f64.sub (f64.mul (local.get $d) (local.get $f)) (f64.mul (local.get $e) (local.get $b))))
  (local.set $k (f64.div (f64.const 1) (f64.add (f64.add (f64.mul (local.get $a) (local.get $p)) (f64.mul (local.get $d) (local.get $q))) (f64.mul (local.get $e) (local.get $r)))))
  (f32.store offset=112 (local.get $m) (f32.demote_f64 (f64.mul (local.get $p) (local.get $k)))) (f32.store offset=116 (local.get $m) (f32.demote_f64 (f64.mul (local.get $q) (local.get $k)))) (f32.store offset=120 (local.get $m) (f32.demote_f64 (f64.mul (local.get $r) (local.get $k)))) (f32.store offset=124 (local.get $m) (f32.const 0))
  (f32.store offset=128 (local.get $m) (f32.demote_f64 (f64.mul (local.get $q) (local.get $k)))) (f32.store offset=132 (local.get $m) (f32.demote_f64 (f64.mul (f64.sub (f64.mul (local.get $a) (local.get $c)) (f64.mul (local.get $e) (local.get $e))) (local.get $k))))
  (local.set $p (f64.mul (f64.sub (f64.mul (local.get $d) (local.get $e)) (f64.mul (local.get $a) (local.get $f))) (local.get $k)))
  (f32.store offset=136 (local.get $m) (f32.demote_f64 (local.get $p))) (f32.store offset=140 (local.get $m) (f32.const 0)) (f32.store offset=144 (local.get $m) (f32.demote_f64 (f64.mul (local.get $r) (local.get $k)))) (f32.store offset=148 (local.get $m) (f32.demote_f64 (local.get $p)))
  (f32.store offset=152 (local.get $m) (f32.demote_f64 (f64.mul (f64.sub (f64.mul (local.get $a) (local.get $b)) (f64.mul (local.get $d) (local.get $d))) (local.get $k)))) (f32.store offset=156 (local.get $m) (f32.const 0))
  (v128.store offset=32 (local.get $m) (f32x4.replace_lane 3 (call $tab (i32.add (local.get $m) (i32.const 112)) (local.get $turn)) (local.get $t))))

;; the first three lanes at $a take $v, no longer than $most; the last lane stays
(func $pieces_hold (param $a i32) (param $v v128) (param $most f32) (local $e f32)
  (local.set $e (call $dot3 (local.get $v) (local.get $v)))
  (if (f32.gt (local.get $e) (f32.mul (local.get $most) (local.get $most))) (then (local.set $v (call $scale3 (local.get $v) (f32.div (local.get $most) (f32.sqrt (local.get $e)))))))
  (v128.store (local.get $a) (f32x4.replace_lane 3 (local.get $v) (f32.load offset=12 (local.get $a)))))

;; call 0, a step of $dt seconds: the parcels of each piece, sixteen looked at together; then the things frozen in,
;; the pieces, the pull, and last the things in ice, which take their motion from their piece
(func $c_pieces (param $dt f32)
  (local $i i32) (local $n i32) (local $j i32) (local $a i32) (local $b i32) (local $l i32) (local $m i32) (local $s i32) (local $bits i32) (local $ice i32) (local $own i32) (local $many i32) (local $fast i32) (local $nice i32) (local $nsteam i32) (local $end i32)
  (local $kind v128) (local $xy v128) (local $yz v128) (local $uv v128) (local $vw v128) (local $z v128) (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $s4 v128) (local $s5 v128) (local $s6 v128) (local $s7 f64) (local $k i32) (local $heavy f64) (local $st i32) (local $top i32) (local $wt f64) (local $w2 v128) (local $sw f64)
  (local.set $i (i32.const 0x1d000))
  (loop $clean (v128.store (local.get $i) (v128.const i64x2 0 0)) (v128.store offset=16 (local.get $i) (v128.const i64x2 0 0)) (br_if $clean (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 32))) (i32.const 0x20400))))
  ;; the sixteen places after the last parcel are marked empty, so that a scan by sixteen needs no last step of its own
  (local.set $n (i32.load (i32.const 0x400))) (v128.store offset=0x5d4500 (local.get $n) (v128.const i64x2 0 0)) (local.set $i (i32.const 0))
  (block $end (loop $sixteen (br_if $end (i32.ge_u (local.get $i) (local.get $n)))
    ;; ice is 2 and steam 3: the second bit is theirs alone, the first tells them apart
    (local.set $kind (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)))
    (if (local.tee $bits (i8x16.bitmask (i16x8.shl (local.get $kind) (i32.const 6)))) (then
      (local.set $l (i8x16.bitmask (i16x8.shl (local.get $kind) (i32.const 7)))) (local.set $nsteam (i32.add (local.get $nsteam) (i32.popcnt (i32.and (local.get $bits) (local.get $l)))))
      (local.set $kind (v128.load offset=0x5ec640 (local.get $i))) (local.set $ice (i32.and (local.get $bits) (i32.xor (i32.or (local.get $l) (i8x16.bitmask (i8x16.eq (local.get $kind) (v128.const i64x2 0 0)))) (i32.const -1))))
      (local.set $nice (i32.add (local.get $nice) (i32.popcnt (local.get $ice)))) (local.set $bits (local.get $ice))
      (block $none (loop $stretch (br_if $none (i32.eqz (local.get $bits)))
        ;; the sums at hand are one piece's: at a parcel of another they are put back and the other's come
        (local.set $j (i32.ctz (local.get $bits)))
        (if (i32.ne (local.tee $l (i32.load8_u offset=0x5ec640 (i32.add (local.get $i) (local.get $j)))) (local.get $own)) (then
          (local.set $s (i32.add (i32.const 0x1d000) (i32.shl (local.get $own) (i32.const 7)))) (f64.store offset=112 (local.get $s) (local.get $s7)) (i32.store offset=120 (local.get $s) (local.get $many)) (i32.store offset=124 (local.get $s) (local.get $top)) (f64.store offset=0x1f048 (i32.mul (local.get $own) (i32.const 80)) (local.get $sw))
          (v128.store (local.get $s) (local.get $s0)) (v128.store offset=16 (local.get $s) (local.get $s1)) (v128.store offset=32 (local.get $s) (local.get $s2)) (v128.store offset=48 (local.get $s) (local.get $s3)) (v128.store offset=64 (local.get $s) (local.get $s4)) (v128.store offset=80 (local.get $s) (local.get $s5)) (v128.store offset=96 (local.get $s) (local.get $s6))
          (local.set $own (local.get $l)) (local.set $fast (i32.load offset=0x80e4 (i32.mul (local.get $l) (i32.const 384))))
          (local.set $s (i32.add (i32.const 0x1d000) (i32.shl (local.get $own) (i32.const 7)))) (local.set $s7 (f64.load offset=112 (local.get $s))) (local.set $many (i32.load offset=120 (local.get $s))) (local.set $top (i32.load offset=124 (local.get $s))) (local.set $sw (f64.load offset=0x1f048 (i32.mul (local.get $own) (i32.const 80))))
          (local.set $s0 (v128.load (local.get $s))) (local.set $s1 (v128.load offset=16 (local.get $s))) (local.set $s2 (v128.load offset=32 (local.get $s))) (local.set $s3 (v128.load offset=48 (local.get $s))) (local.set $s4 (v128.load offset=64 (local.get $s))) (local.set $s5 (v128.load offset=80 (local.get $s))) (local.set $s6 (v128.load offset=96 (local.get $s)))))
        ;; its parcels that follow one another here
        (local.set $k (i32.ctz (i32.xor (i32.shr_u (i32.and (local.get $ice) (i8x16.bitmask (i8x16.eq (local.get $kind) (i8x16.splat (local.get $own))))) (local.get $j)) (i32.const -1))))
        (local.set $many (i32.add (local.get $many) (local.get $k))) (local.set $a (i32.add (i32.const 0x214000) (i32.shl (i32.add (local.get $i) (local.get $j)) (i32.const 4)))) (local.set $end (i32.add (local.get $a) (i32.shl (local.get $k) (i32.const 4))))
        (local.set $bits (i32.and (local.get $bits) (i32.shl (i32.const -1) (i32.add (local.get $j) (local.get $k)))))
        ;; of a piece that stands fast only the middle is asked for
        (if (local.get $fast) (then
          (loop $parcel
            (local.set $st (i32.shr_u (i32.load8_u offset=0x5d4500 (i32.shr_u (i32.sub (local.get $a) (i32.const 0x214000)) (i32.const 4))) (i32.const 2))) (local.set $top (select (local.get $st) (local.get $top) (i32.gt_u (local.get $st) (local.get $top))))
            (local.set $wt (f64.promote_f32 (f32.load offset=0x1400 (i32.shl (local.get $st) (i32.const 7))))) (local.set $w2 (f64x2.splat (local.get $wt))) (local.set $sw (f64.add (local.get $sw) (local.get $wt)))
            (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $w2) (f64x2.promote_low_f32x4 (v128.load64_zero (local.get $a)))))) (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $w2) (f64x2.promote_low_f32x4 (v128.load64_zero offset=8 (local.get $a))))))
            (br_if $parcel (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 16))) (local.get $end)))) (br $stretch)))
        ;; the places are at 0x214000, the speeds 0x180140 farther on
        (loop $parcel
          (local.set $st (i32.shr_u (i32.load8_u offset=0x5d4500 (i32.shr_u (i32.sub (local.get $a) (i32.const 0x214000)) (i32.const 4))) (i32.const 2))) (local.set $top (select (local.get $st) (local.get $top) (i32.gt_u (local.get $st) (local.get $top))))
          (local.set $wt (f64.promote_f32 (f32.load offset=0x1400 (i32.shl (local.get $st) (i32.const 7))))) (local.set $w2 (f64x2.splat (local.get $wt))) (local.set $sw (f64.add (local.get $sw) (local.get $wt)))
          (local.set $xy (f64x2.promote_low_f32x4 (v128.load64_zero (local.get $a)))) (local.set $yz (f64x2.promote_low_f32x4 (v128.load64_zero offset=4 (local.get $a))))
          (local.set $uv (f64x2.promote_low_f32x4 (v128.load64_zero offset=0x180140 (local.get $a)))) (local.set $vw (f64x2.promote_low_f32x4 (v128.load64_zero offset=0x180144 (local.get $a)))) (local.set $z (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $yz) (local.get $yz)))
          (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $w2) (local.get $xy)))) (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $w2) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $yz) (local.get $vw))))) (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $w2) (local.get $uv))))
          (local.set $s3 (f64x2.add (local.get $s3) (f64x2.mul (local.get $w2) (f64x2.mul (local.get $xy) (local.get $xy))))) (local.set $s4 (f64x2.add (local.get $s4) (f64x2.mul (local.get $w2) (f64x2.mul (local.get $xy) (local.get $yz)))))
          (local.set $s5 (f64x2.add (local.get $s5) (f64x2.mul (local.get $w2) (f64x2.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $xy) (local.get $z)) (local.get $z)))))
          (local.set $s6 (f64x2.add (local.get $s6) (f64x2.mul (local.get $w2) (f64x2.sub (f64x2.mul (local.get $xy) (local.get $vw)) (f64x2.mul (local.get $yz) (local.get $uv))))))
          (local.set $s7 (f64.add (local.get $s7) (f64.mul (local.get $wt) (f64.sub (f64.mul (f64x2.extract_lane 0 (local.get $z)) (f64x2.extract_lane 0 (local.get $uv))) (f64.mul (f64x2.extract_lane 0 (local.get $xy)) (f64x2.extract_lane 1 (local.get $vw)))))))
          (br_if $parcel (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 16))) (local.get $end)))) (br $stretch)))))
    (local.set $i (i32.add (local.get $i) (i32.const 16))) (br $sixteen)))
  (local.set $s (i32.add (i32.const 0x1d000) (i32.shl (local.get $own) (i32.const 7)))) (f64.store offset=112 (local.get $s) (local.get $s7)) (i32.store offset=120 (local.get $s) (local.get $many)) (i32.store offset=124 (local.get $s) (local.get $top)) (f64.store offset=0x1f048 (i32.mul (local.get $own) (i32.const 80)) (local.get $sw))
  (v128.store (local.get $s) (local.get $s0)) (v128.store offset=16 (local.get $s) (local.get $s1)) (v128.store offset=32 (local.get $s) (local.get $s2)) (v128.store offset=48 (local.get $s) (local.get $s3)) (v128.store offset=64 (local.get $s) (local.get $s4)) (v128.store offset=80 (local.get $s) (local.get $s5)) (v128.store offset=96 (local.get $s) (local.get $s6))
  (i32.store (i32.const 0x420) (local.get $nice)) (i32.store (i32.const 0x424) (local.get $nsteam))
  ;; the things frozen in; one whose piece is gone is by itself again
  (local.set $b (i32.const 1)) (local.set $m (i32.const 0x8180))
  (loop $thing
    (if (i32.load offset=224 (local.get $m)) (then (local.set $l (i32.load offset=236 (local.get $m))) (if (i32.ne (local.get $l) (local.get $b)) (then (local.set $s (i32.add (i32.const 0x1d000) (i32.shl (local.get $l) (i32.const 7))))
      (if (i32.eqz (i32.load offset=120 (local.get $s))) (then (i32.store offset=236 (local.get $m) (local.get $b))) (else
        (local.set $heavy (f64.div (f64.promote_f32 (f32.load offset=44 (local.get $m))) (f64.promote_f32 (f32.load (i32.const 0x46c)))))
        (call $pieces_thing (local.get $m) (local.get $heavy) (local.get $s) (i32.add (i32.const 0x1f000) (i32.mul (local.get $l) (i32.const 80))))
        (local.set $l (call $mover (local.get $l))) (f32.store offset=268 (local.get $l) (f32.add (f32.load offset=268 (local.get $l)) (f32.demote_f64 (local.get $heavy))))))))))
    (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $thing (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25))))
  ;; the pieces, from 25 to 63; one without parcels is no more
  (loop $piece
    (local.set $s (i32.add (i32.const 0x1d000) (i32.shl (local.get $b) (i32.const 7))))
    (if (i32.eqz (i32.load offset=120 (local.get $s))) (then (call $crack_blank (local.get $m))) (else (call $pieces_piece (local.get $b) (local.get $m) (local.get $s) (i32.add (i32.const 0x1f000) (i32.mul (local.get $b) (i32.const 80))) (local.get $dt))))
    (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $piece (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 64))))
  ;; the pull on all that goes by itself; nothing is faster than 300 cells a second or spins faster than 60
  (local.set $b (i32.const 1)) (local.set $m (i32.const 0x8180))
  (loop $pull
    (if (i32.and (i32.and (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0)) (i32.eqz (i32.load offset=228 (local.get $m)))) (i32.eq (i32.load offset=236 (local.get $m)) (local.get $b))) (then
      (call $pieces_hold (i32.add (local.get $m) (i32.const 16)) (f32x4.add (call $xyz (v128.load offset=16 (local.get $m))) (call $scale3 (call $pull_at (call $xyz (v128.load (local.get $m)))) (local.get $dt))) (f32.const 300))
      (call $pieces_hold (i32.add (local.get $m) (i32.const 32)) (call $scale3 (call $xyz (v128.load offset=32 (local.get $m))) (f32.sub (f32.const 1) (f32.mul (f32.const 0.3) (local.get $dt)))) (f32.const 60))))
    (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $pull (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 64))))
  ;; what is frozen in goes with its piece
  (local.set $b (i32.const 1)) (local.set $m (i32.const 0x8180))
  (loop $with
    (local.set $l (i32.load offset=236 (local.get $m)))
    (if (i32.and (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0)) (i32.ne (local.get $l) (local.get $b))) (then (local.set $l (call $mover (local.get $l)))
      (v128.store offset=16 (local.get $m) (f32x4.replace_lane 3 (call $speed_at (local.get $l) (call $xyz (v128.load (local.get $m)))) (f32.load offset=28 (local.get $m))))
      (v128.store offset=32 (local.get $m) (f32x4.replace_lane 3 (v128.load offset=32 (local.get $l)) (f32.load offset=44 (local.get $m))))))
    (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $with (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25)))))
