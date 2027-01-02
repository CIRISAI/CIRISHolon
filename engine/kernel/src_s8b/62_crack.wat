;; =====================================================================================================
;; 62_crack.wat -- tier S8a, call 12, ice breaks, and the names of its pieces.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Ice breaks where it is struck hard, so this call looks at the spots where ice met something in this step. Where a
;;   blow was fast and strong enough, a die throws a few points round the spot, and the ice near the blow goes to the
;;   nearest of them: each point is the start of a new piece. The ice at the spot itself is loose chips. Chips and
;;   pieces are kicked away from the blow. The names of the pieces, 25 to 63, are given out here too, for all calls
;;   that make one.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47), part 3, items 9 to 11: a small ball leaves a mark in the ice and a
;;   heavy one shatters it. The gate P3 holds its bits and P4 what it changed.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly.
;;   $crack_break hands whole parcels from the old piece to the new ones and counts them there, and $c_crack counts
;;   the blows in the books.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 12; part 3, items 9 to 11; B1 (the die), B3 (laws 19, 30, 31, 32), B7 (w_free).
;; REFEREE. holon-splash-ref/src/ice.rs, `Splash::crack`, `name`, `free_label`; state.rs, `MOVER0`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: nblows and blows; pl and pv of the ice near a blow; in pk a 0 at the sixteen places after the last
;;   parcel; in mv the records of new pieces, and of the broken one the seconds till it can break again (252); the
;;   last of the books, how many blows; and rng, by the die.
;;   Reads: n, nice, nhits, hits, v0, px, pv, pk, pl, mv; laws 19, 30, 31 and 32.
;;   Working room, 0x1d000 to 0x1d0c0, twelve places for starts, four bytes each: 0x1d000 x, 0x1d030 y, 0x1d060 z, all
;;   f32, and 0x1d090 the name, an i32. A place without a start holds 1e30, 0, 0 and the broken piece's own name.
;;
;; CALLS.     $mover, $xyz, $mn, $rnd3, $scale3, $mx, $len3, $rnd (10_sums.wat).
;; CALLED BY. 30_pieces.wat: $crack_blank; 65_change.wat: $name, $crack_blank; 66_part.wat: $crack_blank, $name;
;;   90_reads.wat: $free_label; 99_calls.wat: $c_crack.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (chip_kick, tough, heir_stands, half_fast, gone_is_ice,
;;            last_starts).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   All blows are noted before the first one breaks anything. Each meeting is looked at both ways, its first mover as
;;   the ice before its second. One blow a piece, eight a step, and ice does not break ice.
;;   The die is thrown for each start that has got a name, x, y and z, and then once for each chip in the order of the
;;   parcels. Where no name is free there is no start and no throw.
;;   Three times a chip's throw is worked out first, and the kick is multiplied by that.
;;   Of two starts that are as near the first one wins. A start that no parcel went to is made blank at the end.
;;   A new piece counts its parcels here. The old one's count is not lowered: the next call 0 counts anew.
;;   A name is free where the record says that nothing is there and counts no parcel.
;;   A new piece out of one that stands fast stands fast too and has no spin ($name). A blow sets its new pieces free.
;;   A blow's work is half its speed times its speed, over the sum of one over each of the two masses.
;;   The record of a piece that stands fast has 0 for one over its mass, so its mass is made from its parcels.
;;   The 0 after the last parcel is written before the scan, which takes sixteen parcels at once.
;;
;; CONSTANTS. 64 parcels: a piece of fewer never breaks. 1.6 cells and 3: a blow reaches 1.6 cells times the fourth
;;   root of its work over law 19, the root held to 3. 3 and 1.5: three starts, and 1.5 more for each cell of reach,
;;   cut to a whole number, five to ten. 0.4 and 0.35: how far out the first lies, in reaches, and how much farther
;;   each next. 0.05: the least length that a throw is divided by. 0.8 and 0.4: how far the blow is felt, in reaches,
;;   and how much farther for each start. 0.5: nearer than half a reach is a chip. 6 cells a second: the kick near the
;;   spot, which falls with the distance. A chip's is up to 3 times that. 0.3 cell: the least distance that a kick is
;;   divided by. 0.4 s: till a piece can break again. 1e30: farther than all.
;; =====================================================================================================

;; the mover at $m as it is when nothing is there: at rest, not turned
(func $crack_blank (param $m i32) (local $a i32)
  (local.set $a (local.get $m))
  (loop $clean (v128.store (local.get $a) (v128.const i64x2 0 0)) (v128.store offset=16 (local.get $a) (v128.const i64x2 0 0)) (br_if $clean (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 32))) (i32.add (local.get $m) (i32.const 384)))))
  (f32.store offset=48 (local.get $m) (f32.const 1)) (f32.store offset=64 (local.get $m) (f32.const 1)) (f32.store offset=84 (local.get $m) (f32.const 1)) (f32.store offset=104 (local.get $m) (f32.const 1)))
;; a name that no piece has, or 0
(func $free_label (result i32) (local $b i32) (local $m i32)
  (local.set $b (i32.const 25)) (local.set $m (i32.const 0xa580))
  (loop $next
    (if (i32.eqz (i32.or (i32.load offset=224 (local.get $m)) (i32.load offset=240 (local.get $m)))) (then (return (local.get $b))))
    (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $next (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 64))))
  (i32.const 0))
;; a new piece of $np parcels, with the spin of the mover $from; out of a piece that stands fast it stands fast too, with no spin. Its name, or 0
(func $name (param $from i32) (param $np i32) (result i32) (local $b i32) (local $m i32) (local $w v128)
  (local.set $b (call $free_label)) (if (i32.eqz (local.get $b)) (then (return (i32.const 0))))
  (local.set $m (call $mover (local.get $b))) (call $crack_blank (local.get $m)) (local.set $w (call $xyz (v128.load offset=32 (call $mover (local.get $from)))))
  (i32.store offset=224 (local.get $m) (i32.const 1)) (i32.store offset=236 (local.get $m) (local.get $b)) (i32.store offset=240 (local.get $m) (local.get $np))
  ;; S8b: it is of the stuff of the piece it comes from, and has that stuff's bounce and grip
  (if (i32.ge_u (local.get $from) (i32.const 25)) (then (i32.store offset=232 (local.get $m) (i32.load offset=232 (call $mover (local.get $from))))))
  (f32.store offset=192 (local.get $m) (f32.load offset=0x1438 (i32.shl (i32.load offset=232 (local.get $m)) (i32.const 7)))) (f32.store offset=196 (local.get $m) (f32.load offset=0x143c (i32.shl (i32.load offset=232 (local.get $m)) (i32.const 7))))
  (if (i32.ge_u (local.get $from) (i32.const 25)) (then (local.set $from (i32.load offset=244 (call $mover (local.get $from)))) (i32.store offset=244 (local.get $m) (local.get $from)) (i32.store offset=228 (local.get $m) (local.get $from))))
  (if (i32.eqz (i32.load offset=228 (local.get $m))) (then (v128.store offset=32 (local.get $m) (local.get $w))))
  (local.get $b))

;; the meeting at $h came with the speed $v: if that is enough to break the piece $l on $o, a thing or the world, the blow is noted
(func $crack_blow (param $h i32) (param $l i32) (param $o i32) (param $v f32) (local $d i32) (local $m i32) (local $n i32) (local $w i32) (local $end i32) (local $give f32) (local $e f32)
  (local.set $n (i32.load (i32.const 0x418)))
  (if (i32.or (i32.or (i32.lt_u (local.get $l) (i32.const 25)) (i32.and (i32.ge_u (local.get $o) (i32.const 25)) (i32.eqz (f32.gt (f32.load (i32.const 0x554)) (f32.const 0))))) (i32.ge_s (local.get $n) (i32.const 8))) (then (return)))
  ;; S8b: how fast and how hard a blow must be is the stuff's of the piece; law 37 lets a piece break on a piece
  (local.set $m (call $mover (local.get $l))) (local.set $d (call $row (i32.load offset=232 (local.get $m)))) (if (f32.lt (local.get $v) (f32.load offset=52 (local.get $d))) (then (return)))
  (if (i32.or (i32.lt_s (i32.load offset=240 (local.get $m)) (i32.const 64)) (f32.gt (f32.load offset=252 (local.get $m)) (f32.const 0))) (then (return)))
  (local.set $give (f32.add (if (result f32) (i32.load offset=228 (local.get $m)) (then (f32.div (f32.const 1) (f32.mul (f32.mul (f32.convert_i32_s (i32.load offset=240 (local.get $m))) (f32.load (i32.const 0x46c))) (f32.load (local.get $d))))) (else (f32.load offset=28 (local.get $m)))) (f32.load offset=28 (call $mover (local.get $o)))))
  (local.set $e (f32.div (f32.mul (f32.mul (f32.const 0.5) (local.get $v)) (local.get $v)) (local.get $give))) (if (f32.le (local.get $e) (f32.load offset=48 (local.get $d))) (then (return)))
  (local.set $w (i32.const 0xc00)) (local.set $end (i32.add (local.get $w) (i32.shl (local.get $n) (i32.const 5))))
  (block $new (loop $known (br_if $new (i32.ge_u (local.get $w) (local.get $end))) (if (i32.eq (i32.load offset=16 (local.get $w)) (local.get $l)) (then (return))) (local.set $w (i32.add (local.get $w) (i32.const 32))) (br $known)))
  (v128.store (local.get $w) (f32x4.replace_lane 3 (v128.load (local.get $h)) (local.get $e))) (i32.store offset=16 (local.get $w) (local.get $l)) (i32.store offset=20 (local.get $w) (local.get $o))
  (f32.store offset=24 (local.get $w) (f32.mul (f32.const 1.6) (call $mn (f32.sqrt (f32.sqrt (f32.div (local.get $e) (f32.load offset=48 (local.get $d))))) (f32.const 3))))
  (i32.store (i32.const 0x418) (i32.add (local.get $n) (i32.const 1))))

;; the blow at $w breaks its piece. The new pieces' starts stand by fours at 0x1d000: x (12), y (12), z (12), and their names (12)
(func $crack_break (param $w i32)
  (local $l i32) (local $k i32) (local $most i32) (local $b i32) (local $m i32) (local $i i32) (local $j i32) (local $n i32) (local $s i32) (local $to i32) (local $bits i32) (local $r f32) (local $far f32) (local $q f32) (local $u f32) (local $kick f32)
  (local $p v128) (local $g v128) (local $d v128) (local $x v128) (local $y v128) (local $z v128) (local $e v128) (local $f v128) (local $h v128) (local $ice v128) (local $own v128)
  (local.set $p (call $xyz (v128.load (local.get $w)))) (local.set $r (f32.load offset=24 (local.get $w))) (local.set $l (i32.load offset=16 (local.get $w))) (local.set $most (i32.add (i32.const 3) (i32.trunc_sat_f32_s (f32.mul (local.get $r) (f32.const 1.5)))))
  ;; a start that is not there is far away, and stands for the piece itself
  (loop $none (v128.store offset=0x1d000 (local.get $s) (v128.const f32x4 1e30 1e30 1e30 1e30)) (v128.store offset=0x1d030 (local.get $s) (v128.const i64x2 0 0)) (v128.store offset=0x1d060 (local.get $s) (v128.const i64x2 0 0)) (v128.store offset=0x1d090 (local.get $s) (i32x4.splat (local.get $l))) (br_if $none (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 16))) (i32.const 48))))
  (block $full (loop $start (br_if $full (i32.ge_s (local.get $k) (local.get $most)))
    (br_if $full (i32.eqz (local.tee $b (call $name (local.get $l) (i32.const 1)))))
    (local.set $g (call $rnd3))
    (local.set $g (f32x4.add (local.get $p) (call $scale3 (local.get $g) (f32.div (f32.mul (local.get $r) (f32.add (f32.const 0.4) (f32.mul (f32.const 0.35) (f32.convert_i32_s (local.get $k))))) (call $mx (call $len3 (local.get $g)) (f32.const 0.05))))))
    (local.set $s (i32.shl (local.get $k) (i32.const 2))) (f32.store offset=0x1d000 (local.get $s) (f32x4.extract_lane 0 (local.get $g))) (f32.store offset=0x1d030 (local.get $s) (f32x4.extract_lane 1 (local.get $g))) (f32.store offset=0x1d060 (local.get $s) (f32x4.extract_lane 2 (local.get $g))) (i32.store offset=0x1d090 (local.get $s) (local.get $b))
    ;; it goes by itself, and holds no parcel until one comes to it
    (local.set $m (call $mover (local.get $b))) (i32.store offset=228 (local.get $m) (i32.const 0)) (i32.store offset=240 (local.get $m) (i32.const 0)) (i32.store offset=244 (local.get $m) (i32.const 0)) (f32.store offset=252 (local.get $m) (f32.const 0.4))
    (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $start)))
  (i32.store offset=28 (local.get $w) (local.get $k)) (f32.store offset=252 (call $mover (local.get $l)) (f32.const 0.4))
  (local.set $far (f32.mul (local.get $r) (f32.add (f32.const 0.8) (f32.mul (f32.const 0.4) (f32.convert_i32_s (local.get $k))))))
  ;; its parcels near the spot, sixteen looked at together; the sixteen places after the last are marked empty
  (local.set $n (i32.load (i32.const 0x400))) (v128.store offset=0x5d4500 (local.get $n) (v128.const i64x2 0 0)) (local.set $ice (i8x16.splat (i32.const 2))) (local.set $own (i8x16.splat (local.get $l)))
  (loop $sixteen
    (local.set $bits (i8x16.bitmask (v128.and (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (local.get $ice)) (i8x16.eq (v128.load offset=0x5ec640 (local.get $i)) (local.get $own)))))
    (block $end (loop $parcel (br_if $end (i32.eqz (local.get $bits)))
      (local.set $j (i32.add (local.get $i) (i32.ctz (local.get $bits)))) (local.set $bits (i32.and (local.get $bits) (i32.sub (local.get $bits) (i32.const 1))))
      (local.set $s (i32.shl (local.get $j) (i32.const 4))) (local.set $x (v128.load offset=0x214000 (local.get $s))) (local.set $d (f32x4.sub (local.get $x) (local.get $p))) (local.set $e (f32x4.mul (local.get $d) (local.get $d)))
      (br_if $parcel (f32.gt (local.tee $q (f32.sqrt (f32.add (f32.add (f32x4.extract_lane 0 (local.get $e)) (f32x4.extract_lane 1 (local.get $e))) (f32x4.extract_lane 2 (local.get $e))))) (local.get $far)))
      (local.set $u (f32.div (local.get $q) (local.get $r))) (local.set $kick (f32.div (f32.const 6) (f32.add (f32.const 1) (f32.mul (local.get $u) (local.get $u)))))
      ;; at the spot it is slush and flies; farther out it goes to the nearest start, the first of them where two are as near
      (if (f32.lt (local.get $u) (f32.const 0.5)) (then (local.set $to (i32.const 0)) (local.set $kick (f32.mul (local.get $kick) (f32.mul (f32.const 3) (call $rnd))))) (else
        (local.set $z (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $x) (local.get $x))) (local.set $y (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $x) (local.get $x))) (local.set $x (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $x) (local.get $x)))
        (local.set $e (f32x4.sub (local.get $x) (v128.load (i32.const 0x1d000)))) (local.set $f (f32x4.sub (local.get $y) (v128.load (i32.const 0x1d030)))) (local.set $h (f32x4.sub (local.get $z) (v128.load (i32.const 0x1d060))))
        (local.set $e (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $e) (local.get $e)) (f32x4.mul (local.get $f) (local.get $f))) (f32x4.mul (local.get $h) (local.get $h)))))
        (local.set $f (f32x4.sub (local.get $x) (v128.load (i32.const 0x1d010)))) (local.set $g (f32x4.sub (local.get $y) (v128.load (i32.const 0x1d040)))) (local.set $h (f32x4.sub (local.get $z) (v128.load (i32.const 0x1d070))))
        (local.set $f (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $f) (local.get $f)) (f32x4.mul (local.get $g) (local.get $g))) (f32x4.mul (local.get $h) (local.get $h)))))
        (local.set $g (f32x4.sub (local.get $x) (v128.load (i32.const 0x1d020)))) (local.set $h (f32x4.sub (local.get $y) (v128.load (i32.const 0x1d050)))) (local.set $x (f32x4.sub (local.get $z) (v128.load (i32.const 0x1d080))))
        (local.set $g (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $g) (local.get $g)) (f32x4.mul (local.get $h) (local.get $h))) (f32x4.mul (local.get $x) (local.get $x)))))
        (local.set $h (f32x4.pmin (f32x4.pmin (local.get $e) (local.get $f)) (local.get $g))) (local.set $h (f32x4.pmin (local.get $h) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $h) (local.get $h)))) (local.set $h (f32x4.pmin (local.get $h) (i8x16.shuffle 4 5 6 7 0 1 2 3 12 13 14 15 8 9 10 11 (local.get $h) (local.get $h))))
        (local.set $to (i32.load offset=0x1d090 (i32.shl (i32.ctz (i32.or (i32.or (i32x4.bitmask (f32x4.eq (local.get $e) (local.get $h))) (i32.shl (i32x4.bitmask (f32x4.eq (local.get $f) (local.get $h))) (i32.const 4))) (i32.shl (i32x4.bitmask (f32x4.eq (local.get $g) (local.get $h))) (i32.const 8)))) (i32.const 2))))))
      (i32.store8 offset=0x5ec640 (local.get $j) (local.get $to))
      (if (i32.and (i32.ne (local.get $to) (local.get $l)) (i32.ne (local.get $to) (i32.const 0))) (then (local.set $m (i32.mul (local.get $to) (i32.const 384))) (i32.store offset=0x80f0 (local.get $m) (i32.add (i32.load offset=0x80f0 (local.get $m)) (i32.const 1)))))
      (local.set $x (v128.load offset=0x394140 (local.get $s)))
      (v128.store offset=0x394140 (local.get $s) (f32x4.replace_lane 3 (f32x4.add (local.get $x) (f32x4.mul (local.get $d) (f32x4.splat (f32.div (local.get $kick) (select (local.get $q) (f32.const 0.3) (f32.gt (local.get $q) (f32.const 0.3))))))) (f32x4.extract_lane 3 (local.get $x)))) (br $parcel)))
    (br_if $sixteen (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $n))))
  ;; a start that no parcel went to is no piece
  (block $end (loop $start (br_if $end (i32.eqz (local.get $k))) (local.set $k (i32.sub (local.get $k) (i32.const 1)))
    (local.set $m (call $mover (i32.load offset=0x1d090 (i32.shl (local.get $k) (i32.const 2))))) (if (i32.eqz (i32.load offset=240 (local.get $m))) (then (call $crack_blank (local.get $m)))) (br $start))))

;; call 12: the blows are noted first, each meeting looked at both ways; then each breaks its piece, in their order
(func $c_crack (local $h i32) (local $end i32) (local $w i32) (local $n i32) (local $v f32)
  (i32.store (i32.const 0x418) (i32.const 0)) (if (i32.eqz (i32.load (i32.const 0x420))) (then (return)))
  (local.set $h (i32.const 0x10000)) (local.set $end (i32.add (local.get $h) (i32.mul (i32.load (i32.const 0x410)) (i32.const 80))))
  (block $all (loop $hits (br_if $all (i32.ge_u (local.get $h) (local.get $end)))
    (local.set $v (f32.neg (f32.load offset=52 (local.get $h))))
    (if (i32.const 1) (then
      (call $crack_blow (local.get $h) (i32.load offset=64 (local.get $h)) (i32.load offset=68 (local.get $h)) (local.get $v)) (call $crack_blow (local.get $h) (i32.load offset=68 (local.get $h)) (i32.load offset=64 (local.get $h)) (local.get $v))))
    (local.set $h (i32.add (local.get $h) (i32.const 80))) (br $hits)))
  (local.set $n (i32.load (i32.const 0x418))) (if (i32.eqz (local.get $n)) (then (return)))
  (i64.store (i32.const 0x5c8) (i64.add (i64.load (i32.const 0x5c8)) (i64.extend_i32_s (local.get $n)))) (local.set $w (i32.const 0xc00)) (local.set $end (i32.add (local.get $w) (i32.shl (local.get $n) (i32.const 5))))
  (loop $break (call $crack_break (local.get $w)) (br_if $break (i32.lt_u (local.tee $w (i32.add (local.get $w) (i32.const 32))) (local.get $end)))))
