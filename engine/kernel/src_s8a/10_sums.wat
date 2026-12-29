;; Small sums that many calls share. An arrow is a v128 of f32 (x, y, z, 0). Every sum has the referee's order.

;; the larger, the smaller, in the referee's reading of signed zeros
(func $mx (param $a f32) (param $b f32) (result f32) (select (local.get $b) (local.get $a) (f32.lt (local.get $a) (local.get $b))))
(func $mn (param $a f32) (param $b f32) (result f32) (select (local.get $b) (local.get $a) (f32.lt (local.get $b) (local.get $a))))
(func $clamp (param $x f32) (param $a f32) (param $b f32) (result f32)
  (local.set $x (select (local.get $a) (local.get $x) (f32.lt (local.get $x) (local.get $a))))
  (select (local.get $b) (local.get $x) (f32.lt (local.get $b) (local.get $x))))
;; (a0 b0 + a1 b1) + a2 b2
(func $dot3 (param $a v128) (param $b v128) (result f32)
  (local.set $a (f32x4.mul (local.get $a) (local.get $b)))
  (f32.add (f32.add (f32x4.extract_lane 0 (local.get $a)) (f32x4.extract_lane 1 (local.get $a))) (f32x4.extract_lane 2 (local.get $a))))
(func $len3 (param $a v128) (result f32) (f32.sqrt (call $dot3 (local.get $a) (local.get $a))))
;; a times b crosswise: a.yzx b.zxy - a.zxy b.yzx
(func $cross3 (param $a v128) (param $b v128) (result v128)
  (f32x4.sub
    (f32x4.mul (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $a) (local.get $a)) (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $b) (local.get $b)))
    (f32x4.mul (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $a) (local.get $a)) (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $b) (local.get $b)))))
;; a table of three rows at $m by an arrow, rows times lanes: (m0 v0 + m1 v1) + m2 v2. For a turn: a world arrow in the thing's own axes
(func $tab (param $m i32) (param $v v128) (result v128)
  (f32x4.add (f32x4.add
      (f32x4.mul (v128.load (local.get $m)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $v) (local.get $v)))
      (f32x4.mul (v128.load offset=16 (local.get $m)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $v) (local.get $v))))
    (f32x4.mul (v128.load offset=32 (local.get $m)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $v) (local.get $v)))))
;; the same table by rows: each lane is a row times the arrow. A thing's own arrow in the world
(func $out3 (param $m i32) (param $v v128) (result v128)
  (f32x4.replace_lane 2 (f32x4.replace_lane 1 (f32x4.replace_lane 0 (v128.const f32x4 0 0 0 0)
      (call $dot3 (v128.load (local.get $m)) (local.get $v))) (call $dot3 (v128.load offset=16 (local.get $m)) (local.get $v))) (call $dot3 (v128.load offset=32 (local.get $m)) (local.get $v))))
;; the first three lanes, the last zero
(func $xyz (param $v v128) (result v128) (v128.and (local.get $v) (v128.const i32x4 -1 -1 -1 0)))
(func $scale3 (param $v v128) (param $s f32) (result v128) (f32x4.mul (local.get $v) (f32x4.splat (local.get $s))))
;; the address of mover b
(func $mover (param $b i32) (result i32) (i32.add (i32.const 0x8000) (i32.mul (local.get $b) (i32.const 384))))
;; the speed of the point $x of the mover at $m
(func $speed_at (param $m i32) (param $x v128) (result v128)
  (f32x4.add (call $xyz (v128.load offset=16 (local.get $m))) (call $cross3 (call $xyz (v128.load offset=32 (local.get $m))) (f32x4.sub (local.get $x) (call $xyz (v128.load (local.get $m)))))))
;; the share of a cell-wide tent that a flat solid covers, its skin $d from the tent's middle
(func $tent (param $d f32) (result f32) (local $q f32)
  (if (f32.ge (local.get $d) (f32.const 1)) (then (return (f32.const 0))))
  (if (f32.ge (local.get $d) (f32.const 0)) (then (local.set $q (f32.sub (f32.const 1) (local.get $d))) (return (f32.mul (f32.const 0.5) (f32.mul (local.get $q) (local.get $q))))))
  (if (f32.ge (local.get $d) (f32.const -1)) (then (local.set $q (f32.add (f32.const 1) (local.get $d))) (return (f32.sub (f32.const 1) (f32.mul (f32.const 0.5) (f32.mul (local.get $q) (local.get $q)))))))
  (f32.const 1))
;; how far $x is from the skin of the part at $p (under zero inside)
(func $part_gap (param $p i32) (param $x v128) (result f32) (local $d v128) (local $k i32) (local $r f32) (local $a f32) (local $b f32) (local $c f32)
  (local.set $d (f32x4.sub (local.get $x) (call $xyz (v128.load (local.get $p))))) (local.set $k (i32.load offset=12 (local.get $p))) (local.set $r (f32.load offset=28 (local.get $p)))
  (if (i32.eqz (local.get $k)) (then (return (f32.sub (call $len3 (local.get $d)) (local.get $r)))))
  (if (i32.ne (local.get $k) (i32.const 1)) (then (return (call $dot3 (local.get $d) (v128.load offset=16 (local.get $p))))))
  (local.set $d (f32x4.add (f32x4.sub (f32x4.abs (local.get $d)) (v128.load offset=16 (local.get $p))) (f32x4.splat (local.get $r))))
  (local.set $a (f32x4.extract_lane 0 (local.get $d))) (local.set $b (f32x4.extract_lane 1 (local.get $d))) (local.set $c (f32x4.extract_lane 2 (local.get $d)))
  (local.set $a (select (local.get $b) (local.get $a) (f32.lt (local.get $a) (local.get $b)))) (local.set $a (select (local.get $c) (local.get $a) (f32.lt (local.get $a) (local.get $c))))
  (f32.sub (f32.add (call $len3 (f32x4.pmax (local.get $d) (v128.const f32x4 0 0 0 0))) (select (f32.const 0) (local.get $a) (f32.lt (f32.const 0) (local.get $a)))) (local.get $r)))
;; the way out of the part at $p at $x
(func $part_way (param $p i32) (param $x v128) (result v128) (local $d v128) (local $q v128) (local $s v128) (local $k i32) (local $l f32) (local $a f32) (local $b f32) (local $c f32)
  (local.set $d (f32x4.sub (local.get $x) (call $xyz (v128.load (local.get $p))))) (local.set $k (i32.load offset=12 (local.get $p)))
  (if (i32.eqz (local.get $k)) (then
    (local.set $l (call $len3 (local.get $d))) (if (f32.lt (local.get $l) (f32.const 1e-6)) (then (return (v128.const f32x4 0 0 1 0))))
    (return (call $xyz (call $scale3 (local.get $d) (f32.div (f32.const 1) (local.get $l)))))))
  (if (i32.ne (local.get $k) (i32.const 1)) (then (return (call $xyz (v128.load offset=16 (local.get $p))))))
  ;; one in the lane's own sign: -1 where the lane is under zero
  (local.set $s (v128.bitselect (v128.const f32x4 -1 -1 -1 -1) (v128.const f32x4 1 1 1 1) (f32x4.lt (local.get $d) (v128.const f32x4 0 0 0 0))))
  (local.set $q (f32x4.add (f32x4.sub (f32x4.abs (local.get $d)) (v128.load offset=16 (local.get $p))) (f32x4.splat (f32.load offset=28 (local.get $p)))))
  (local.set $a (f32x4.extract_lane 0 (local.get $q))) (local.set $b (f32x4.extract_lane 1 (local.get $q))) (local.set $c (f32x4.extract_lane 2 (local.get $q)))
  (if (i32.and (i32.and (f32.le (local.get $a) (f32.const 0)) (f32.le (local.get $b) (f32.const 0))) (f32.le (local.get $c) (f32.const 0))) (then
    (if (i32.and (f32.ge (local.get $a) (local.get $b)) (f32.ge (local.get $a) (local.get $c))) (then (return (v128.and (local.get $s) (v128.const i32x4 -1 0 0 0)))))
    (if (f32.ge (local.get $b) (local.get $c)) (then (return (v128.and (local.get $s) (v128.const i32x4 0 -1 0 0)))))
    (return (v128.and (local.get $s) (v128.const i32x4 0 0 -1 0)))))
  (local.set $q (f32x4.pmax (local.get $q) (v128.const f32x4 0 0 0 0)))
  (call $xyz (f32x4.mul (call $scale3 (local.get $q) (f32.div (f32.const 1) (call $len3 (local.get $q)))) (local.get $s))))
;; the part of a thing that the last $gap found nearest
(global $near (mut i32) (i32.const 0))
;; how far $x is from the skin of thing $b
(func $gap (param $b i32) (param $x v128) (result f32) (local $m i32) (local $h i32) (local $n i32) (local $j i32) (local $g f32) (local $d f32)
  (local.set $m (call $mover (local.get $b)))
  (local.set $x (call $scale3 (call $tab (i32.add (local.get $m) (i32.const 64)) (f32x4.sub (local.get $x) (call $xyz (v128.load (local.get $m))))) (f32.load offset=188 (local.get $m))))
  (local.set $h (i32.add (i32.const 0xe000) (i32.mul (i32.load offset=232 (local.get $m)) (i32.const 272)))) (local.set $n (i32.load (local.get $h))) (local.set $g (f32.const 1e9)) (global.set $near (i32.const 0))
  (block $end (loop $part (br_if $end (i32.ge_s (local.get $j) (local.get $n)))
    (local.set $d (call $part_gap (i32.add (local.get $h) (i32.add (i32.const 16) (i32.shl (local.get $j) (i32.const 5)))) (local.get $x)))
    (if (f32.lt (local.get $d) (local.get $g)) (then (local.set $g (local.get $d)) (global.set $near (local.get $j))))
    (local.set $j (i32.add (local.get $j) (i32.const 1))) (br $part)))
  (f32.mul (local.get $g) (f32.load offset=172 (local.get $m))))
;; the way out of part $k of thing $b at $x
(func $way (param $b i32) (param $x v128) (param $k i32) (result v128) (local $m i32)
  (local.set $m (call $mover (local.get $b)))
  (local.set $x (call $scale3 (call $tab (i32.add (local.get $m) (i32.const 64)) (f32x4.sub (local.get $x) (call $xyz (v128.load (local.get $m))))) (f32.load offset=188 (local.get $m))))
  (call $out3 (i32.add (local.get $m) (i32.const 64)) (call $part_way (i32.add (i32.add (i32.const 0xe010) (i32.mul (i32.load offset=232 (local.get $m)) (i32.const 272))) (i32.shl (local.get $k) (i32.const 5))) (local.get $x))))
;; how far $x is from the still world
(func $world_gap (param $x v128) (result f32) (local $m f32) (local $p i32) (local $e i32) (local $d f32)
  (local.set $m (f32.const 1e9)) (local.set $p (i32.const 0x900)) (local.set $e (i32.add (local.get $p) (i32.shl (i32.load (i32.const 0x41c)) (i32.const 5))))
  (block $end (loop $part (br_if $end (i32.ge_u (local.get $p) (local.get $e)))
    (local.set $d (call $part_gap (local.get $p) (local.get $x))) (local.set $m (select (local.get $d) (local.get $m) (f32.lt (local.get $d) (local.get $m))))
    (local.set $p (i32.add (local.get $p) (i32.const 32))) (br $part)))
  (local.get $m))
;; the pull at $x: even, or to a planet's middle
(func $pull_at (param $x v128) (result v128) (local $g v128) (local $d v128) (local $r f32) (local $big f32) (local $a f32)
  (local.set $g (v128.load (i32.const 0x490))) (local.set $big (f32x4.extract_lane 3 (local.get $g))) (if (f32.eq (local.get $big) (f32.const 0)) (then (return (call $xyz (local.get $g)))))
  (local.set $d (call $xyz (f32x4.sub (local.get $x) (local.get $g)))) (local.set $r (call $mx (call $len3 (local.get $d)) (f32.const 1e-3)))
  (local.set $a (if (result f32) (f32.lt (local.get $r) (local.get $big)) (then (f32.div (f32.mul (f32.load (i32.const 0x48c)) (local.get $r)) (local.get $big)))
    (else (f32.div (f32.mul (f32.mul (f32.load (i32.const 0x48c)) (local.get $big)) (local.get $big)) (f32.mul (local.get $r) (local.get $r))))))
  (call $xyz (call $scale3 (local.get $d) (f32.div (f32.neg (local.get $a)) (local.get $r)))))
;; the next number of the die, 0 up to 1 (Marsaglia's shifts)
(func $rnd (result f32) (local $r i32)
  (local.set $r (i32.load (i32.const 0x44c))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 13)))) (local.set $r (i32.xor (local.get $r) (i32.shr_u (local.get $r) (i32.const 17)))) (local.set $r (i32.xor (local.get $r) (i32.shl (local.get $r) (i32.const 5))))
  (i32.store (i32.const 0x44c) (local.get $r)) (f32.mul (f32.convert_i32_u (i32.shr_u (local.get $r) (i32.const 8))) (f32.const 0x1p-24)))
;; three numbers of the die less a half, x first
(func $rnd3 (result v128) (local $v v128)
  (local.set $v (f32x4.replace_lane 0 (v128.const f32x4 0 0 0 0) (f32.sub (call $rnd) (f32.const 0.5)))) (local.set $v (f32x4.replace_lane 1 (local.get $v) (f32.sub (call $rnd) (f32.const 0.5))))
  (f32x4.replace_lane 2 (local.get $v) (f32.sub (call $rnd) (f32.const 0.5))))
;; a parcel's cell
(func $cell (param $x v128) (result i32)
  (local.set $x (i32x4.trunc_sat_f32x4_s (local.get $x)))
  (i32.add (i32.add (i32x4.extract_lane 0 (local.get $x)) (i32.mul (i32.load (i32.const 0x450)) (i32x4.extract_lane 1 (local.get $x)))) (i32.mul (i32.load (i32.const 0x45c)) (i32x4.extract_lane 2 (local.get $x)))))
;; a turn's rows at $to, from the turn $q (1, i, j, k): the last lane of a row is zero
(func $rows_of (param $to i32) (param $q v128) (local $w f32) (local $x f32) (local $y f32) (local $z f32) (local $x2 f32) (local $y2 f32) (local $z2 f32)
  (local.set $w (f32x4.extract_lane 0 (local.get $q))) (local.set $x (f32x4.extract_lane 1 (local.get $q))) (local.set $y (f32x4.extract_lane 2 (local.get $q))) (local.set $z (f32x4.extract_lane 3 (local.get $q)))
  (local.set $x2 (f32.add (local.get $x) (local.get $x))) (local.set $y2 (f32.add (local.get $y) (local.get $y))) (local.set $z2 (f32.add (local.get $z) (local.get $z)))
  (f32.store (local.get $to) (f32.sub (f32.const 1) (f32.add (f32.mul (local.get $y) (local.get $y2)) (f32.mul (local.get $z) (local.get $z2)))))
  (f32.store offset=4 (local.get $to) (f32.sub (f32.mul (local.get $x) (local.get $y2)) (f32.mul (local.get $w) (local.get $z2))))
  (f32.store offset=8 (local.get $to) (f32.add (f32.mul (local.get $x) (local.get $z2)) (f32.mul (local.get $w) (local.get $y2)))) (f32.store offset=12 (local.get $to) (f32.const 0))
  (f32.store offset=16 (local.get $to) (f32.add (f32.mul (local.get $x) (local.get $y2)) (f32.mul (local.get $w) (local.get $z2))))
  (f32.store offset=20 (local.get $to) (f32.sub (f32.const 1) (f32.add (f32.mul (local.get $x) (local.get $x2)) (f32.mul (local.get $z) (local.get $z2)))))
  (f32.store offset=24 (local.get $to) (f32.sub (f32.mul (local.get $y) (local.get $z2)) (f32.mul (local.get $w) (local.get $x2)))) (f32.store offset=28 (local.get $to) (f32.const 0))
  (f32.store offset=32 (local.get $to) (f32.sub (f32.mul (local.get $x) (local.get $z2)) (f32.mul (local.get $w) (local.get $y2))))
  (f32.store offset=36 (local.get $to) (f32.add (f32.mul (local.get $y) (local.get $z2)) (f32.mul (local.get $w) (local.get $x2))))
  (f32.store offset=40 (local.get $to) (f32.sub (f32.const 1) (f32.add (f32.mul (local.get $x) (local.get $x2)) (f32.mul (local.get $y) (local.get $y2))))) (f32.store offset=44 (local.get $to) (f32.const 0)))
;; a mover's rows and what turns it, from its turn (the referee's Mover::turn). $m is its address
(func $turn (param $m i32) (local $a i32) (local $b i32) (local $k v128) (local $ra v128) (local $q v128)
  (call $rows_of (i32.add (local.get $m) (i32.const 64)) (v128.load offset=48 (local.get $m)))
  (if (i32.or (i32.ne (i32.load offset=228 (local.get $m)) (i32.const 0)) (f32.le (f32.load offset=44 (local.get $m)) (f32.const 0))) (then
    (f32.store offset=28 (local.get $m) (f32.const 0)) (v128.store offset=112 (local.get $m) (v128.const i64x2 0 0)) (v128.store offset=128 (local.get $m) (v128.const i64x2 0 0)) (v128.store offset=144 (local.get $m) (v128.const i64x2 0 0)) (return)))
  (f32.store offset=28 (local.get $m) (f32.div (f32.const 1) (f32.load offset=44 (local.get $m)))) (local.set $k (f32x4.div (v128.const f32x4 1 1 1 1) (v128.load offset=160 (local.get $m))))
  (loop $row
    (local.set $ra (v128.load offset=64 (i32.add (local.get $m) (i32.shl (local.get $a) (i32.const 4))))) (local.set $b (i32.const 0))
    (loop $col
      (local.set $q (f32x4.mul (f32x4.mul (local.get $ra) (v128.load offset=64 (i32.add (local.get $m) (i32.shl (local.get $b) (i32.const 4))))) (local.get $k)))
      (f32.store offset=112 (i32.add (local.get $m) (i32.add (i32.shl (local.get $a) (i32.const 4)) (i32.shl (local.get $b) (i32.const 2))))
        (f32.add (f32.add (f32x4.extract_lane 0 (local.get $q)) (f32x4.extract_lane 1 (local.get $q))) (f32x4.extract_lane 2 (local.get $q))))
      (br_if $col (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 3))))
    (br_if $row (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (i32.const 3)))))
