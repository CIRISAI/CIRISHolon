;; =====================================================================================================
;; 45_carry.wat -- tier S8a, call 10, the parcels go.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Every free parcel is carried: water, and ice of no piece. It takes the change that the step made to the water's
;;   speed where it is, and a little of that speed itself. Then it goes half a step with the water, and with the speed
;;   found there the whole step from where it stood. One that is alone in the air falls freely. Things, ice, the still
;;   world and closed sides push out what came into them, and what reaches an open side is gone.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): parcels carry the water, and this call moves them. The gate P3 holds
;;   its bits and the speed of the fastest, P4 what it changed, and P5 the count of the parcels that left.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly.
;;   $carry_gone hands each parcel that leaves to the books' count, and $take hands its heat to what went out.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 10; laws 0, 20 to 22 and 29 of B3, the pull of B5, the books of B7.
;; REFEREE. holon-splash-ref/src/flow.rs, `Splash::carry`, `Splash::off_ice`, `seat`, `get2`, `get1`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: px, pv, vmax, the books' n_lost; by $take: n, the books' out, all six parcel arrays. Reads: cc, fu to fw,
;;   vu0 to vu2, nm, wn, lc, pk, pl, mv, shapes, world, nworld, law, pull, gs, nx to sz, closed, the global $near.
;;   Working room, 0x1d000 to 0x1fc44, sixteen bytes a number up to 0x1d180:
;;     0x1d000 as f32 nx and sz times 8, both times 4, both alone; 0x1d060 as i32 both times 8, both times 4
;;     0x1d0a0 the step, half of it, law 0, one less that, laws 21, 20 and 22; 0x1d110 is free
;;     0x1d120 the lower ends, 0x1d130 the upper, 0x1d140 and 0x1d150 those of the shut sides, an open one at infinity
;;     0x1d160 two sums put down and never read; 0x1d2c0 the list of those taken one by one, 192 of four bytes at most
;;     0x1d180 as i32 the numbers of parcels brought together, times 16; 0x1d600 their places, 0x1da00 speeds, 64 each
;;     0x1de00 sixteen records of 448 bytes for four parcels each, sixteen bytes a number:
;;       0 x, y, z and air as they came; 64 how far into the cell and into the cell of middles, along x, y, z
;;       160 the first cell of the middles (times 16), of the faces across x, y, z (times 8)
;;       224, 288, 352 for the faces across x, y, z: speed and change at the lower and the upper face, a row a parcel
;;       416 how full it is; 432 the speed squared. Later: 48 the new air; 64 the new place before the sides; 112 its
;;       cell; 224, 288, 352 for x, y, z the seat half a step on (two), the new speed, its faces' first cell (times 4)
;;     0x1fa00 by its number a thing's middle and its reach squared; 0x1fc00 the stretches through water, two i32 each
;;
;; CALLS.     $mover, $dot3, $len3, $mx, $cell, $gap, $way, $scale3, $speed_at, $mn, $part_gap, $part_way
;;            (10_sums.wat); $take (20_setup.wat).
;; CALLED BY. 99_calls.wat: $c_carry.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (carry_faces_y, carry_last_parcel, froth_order, spray_falls_up,
;;            second_thing, gone_passes_over, no_clean_turn).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   No parcel reads what another wrote, so four go at once. Sums keep the referee's order: middles by rows, lower end
;;   first; faces, in pass two, from a zero, whose sign counts in a speed. A place stays 2.01 from the ends, so its
;;   cells are there. The tests for the list let too many through, never too few. $carry_near weighs each again from
;;   its record, so one listed twice comes out the same: the cell's two things, ice, still world, sides, the drag
;;   where still world or a shut side held it, the top speed. The cell is that of the place before any push, held
;;   between the sides. At an open side all but steam go, and who fills the place of one that left is looked at too.
;;
;; CONSTANTS. In cells: 0.5 from face to middle; 2.01 the ends of a place, 0.01 before them (2.02) an open one takes;
;;   0.1 and 0.05 the skins of thing and still world, 0.12 and 0.07 for the list; 0.3 the most ice pushes; 1e9 no end;
;;   300 a second the top speed. Shares: 0.05 the least room, ice or slope; from 0.95 full 0.25 of the froth; ice over
;;   0.55 pushes to 0.5, by a slope of 0.4 at least; a film keeps 0.92 of its speed, ice 0.75. 1e-3: the least way to
;;   a middle that pulls, the most a clean turn is off. 1.003 lengthens a reach. 2^23: its last bits count cells.
;; =====================================================================================================

;; call 10, a step of $dt seconds. Up to sixty-four parcels at a time go through six passes: the seats, what the cells
;; around them hold, the change, the whole step, the sides, who touches something. Who does, who is too fast, and a
;; film or loose ice past a shut side are then taken one by one. Last come vmax and, for open sides, $carry_gone
(func $c_carry (param $dt f32)
  (local $nn i32) (local $nx i32) (local $sz i32) (local $b i32) (local $many i32) (local $odd i32) (local $mask i32) (local $near i32) (local $px i32) (local $pv i32) (local $at i32) (local $av i32) (local $g i32) (local $end i32) (local $c i32) (local $j i32) (local $r i32) (local $i0 i32) (local $i1 i32) (local $i2 i32) (local $i3 i32) (local $x4 i32) (local $z4 i32) (local $zx4 i32) (local $x8 i32) (local $z8 i32) (local $x16 i32) (local $z16 i32) (local $zx16 i32) (local $way i32) (local $from i32) (local $to i32) (local $spray i32) (local $reach i32)
  (local $one v128) (local $half v128) (local $step v128) (local $fast v128) (local $thin v128) (local $vmax v128) (local $r0 v128) (local $r1 v128) (local $r2 v128) (local $r3 v128) (local $t v128) (local $s v128) (local $e v128) (local $f v128) (local $p v128) (local $q v128) (local $x v128) (local $y v128) (local $z v128) (local $a v128) (local $m v128) (local $n v128) (local $dd v128) (local $ix v128) (local $iy v128) (local $iz v128) (local $mx v128) (local $my v128) (local $mz v128) (local $vx v128) (local $vy v128) (local $vz v128) (local $ey v128) (local $ez v128) (local $dy v128) (local $dz v128) (local $fx v128) (local $fy v128) (local $fz v128) (local $gx v128) (local $gy v128) (local $gz v128) (local $w0 v128) (local $w1 v128) (local $w2 v128) (local $w3 v128) (local $l1 v128) (local $h1 v128)
  (local.set $nn (i32.load (i32.const 0x400))) (local.set $nx (i32.load (i32.const 0x450))) (local.set $sz (i32.load (i32.const 0x45c))) (local.set $one (v128.const f32x4 1 1 1 1)) (local.set $half (v128.const f32x4 0.5 0.5 0.5 0.5))
  ;; a step along y, along z, and from the second row to the third, in bytes of an array
  (local.set $x4 (i32.shl (local.get $nx) (i32.const 2))) (local.set $z4 (i32.shl (local.get $sz) (i32.const 2))) (local.set $zx4 (i32.sub (local.get $z4) (local.get $x4))) (local.set $x8 (i32.shl (local.get $nx) (i32.const 3))) (local.set $z8 (i32.shl (local.get $sz) (i32.const 3)))
  (local.set $x16 (i32.shl (local.get $nx) (i32.const 4))) (local.set $z16 (i32.shl (local.get $sz) (i32.const 4))) (local.set $zx16 (i32.sub (local.get $z16) (local.get $x16)))
  ;; the numbers for four lanes: the same steps, as numbers and as whole numbers
  (v128.store (i32.const 0x1d000) (f32x4.convert_i32x4_s (i32x4.splat (local.get $x8)))) (v128.store (i32.const 0x1d010) (f32x4.convert_i32x4_s (i32x4.splat (local.get $z8))))
  (v128.store (i32.const 0x1d020) (f32x4.convert_i32x4_s (i32x4.splat (local.get $x4)))) (v128.store (i32.const 0x1d030) (f32x4.convert_i32x4_s (i32x4.splat (local.get $z4))))
  (v128.store (i32.const 0x1d040) (f32x4.convert_i32x4_s (i32x4.splat (local.get $nx)))) (v128.store (i32.const 0x1d050) (f32x4.convert_i32x4_s (i32x4.splat (local.get $sz))))
  (v128.store (i32.const 0x1d060) (i32x4.splat (local.get $x8))) (v128.store (i32.const 0x1d070) (i32x4.splat (local.get $z8))) (v128.store (i32.const 0x1d080) (i32x4.splat (local.get $x4))) (v128.store (i32.const 0x1d090) (i32x4.splat (local.get $z4)))
  ;; the step and half of it; the law: how much of its own speed a parcel keeps, and the rest; stir, froth, calm
  (v128.store (i32.const 0x1d0a0) (f32x4.splat (local.get $dt))) (v128.store (i32.const 0x1d0b0) (f32x4.splat (f32.mul (f32.const 0.5) (local.get $dt)))) (v128.store (i32.const 0x1d0c0) (v128.load32_splat (i32.const 0x4c0))) (v128.store (i32.const 0x1d0d0) (f32x4.sub (local.get $one) (v128.load32_splat (i32.const 0x4c0))))
  (v128.store (i32.const 0x1d0e0) (v128.load32_splat (i32.const 0x514))) (v128.store (i32.const 0x1d0f0) (v128.load32_splat (i32.const 0x510))) (v128.store (i32.const 0x1d100) (v128.load32_splat (i32.const 0x518)))
  ;; the sides, lower and upper; and the same for the shut ones, an open one out of reach
  (local.set $l1 (v128.const f32x4 2.01 2.01 2.01 0)) (local.set $h1 (v128.and (f32x4.sub (f32x4.convert_i32x4_s (v128.load (i32.const 0x450))) (local.get $l1)) (v128.const i32x4 -1 -1 -1 0))) (v128.store (i32.const 0x1d120) (local.get $l1)) (v128.store (i32.const 0x1d130) (local.get $h1))
  (local.set $m (i32x4.ne (v128.and (i32x4.splat (i32.load (i32.const 0x464))) (v128.const i32x4 1 4 16 0)) (v128.const i32x4 0 0 0 0))) (v128.store (i32.const 0x1d140) (v128.bitselect (local.get $l1) (v128.const f32x4 -inf -inf -inf -inf) (local.get $m)))
  (local.set $m (i32x4.ne (v128.and (i32x4.splat (i32.load (i32.const 0x464))) (v128.const i32x4 2 8 32 0)) (v128.const i32x4 0 0 0 0))) (v128.store (i32.const 0x1d150) (v128.bitselect (local.get $h1) (v128.const f32x4 inf inf inf inf) (local.get $m)))
  (local.set $spray (i32.const 1))
  (block $done (loop $chunk (br_if $done (i32.ge_s (local.get $b) (local.get $nn)))
    ;; the next sixteens that are all water, up to four of them, are read where they lie
    (local.set $px (i32.add (i32.const 0x214000) (i32.shl (local.get $b) (i32.const 4)))) (local.set $pv (i32.add (i32.const 0x394140) (i32.shl (local.get $b) (i32.const 4)))) (local.set $many (i32.const 0)) (local.set $odd (i32.const 0))
    (block $full (loop $sixteen
      (br_if $full (i32.gt_s (i32.add (local.get $b) (i32.const 16)) (local.get $nn))) (br_if $full (i32.eqz (i8x16.all_true (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $b)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (v128.const i8x16 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1)))))
      (local.set $b (i32.add (local.get $b) (i32.const 16))) (br_if $sixteen (i32.lt_u (local.tee $many (i32.add (local.get $many) (i32.const 16))) (i32.const 64)))))
    ;; where anything but water lies between, and at the end, those that go by themselves are brought together first
    (if (i32.eqz (local.get $many)) (then
      (local.set $odd (i32.const 1)) (local.set $px (i32.const 0x1d600)) (local.set $pv (i32.const 0x1da00))
      (loop $sixteen
        (local.set $m (v128.and (v128.load offset=0x5d4500 (local.get $b)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)))
        (local.set $mask (i8x16.bitmask (v128.or (i8x16.eq (local.get $m) (v128.const i8x16 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1)) (v128.and (i8x16.eq (local.get $m) (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2)) (i8x16.eq (v128.load offset=0x5ec640 (local.get $b)) (v128.const i64x2 0 0))))))
        (if (i32.gt_s (i32.add (local.get $b) (i32.const 16)) (local.get $nn)) (then (local.set $mask (i32.and (local.get $mask) (i32.sub (i32.shl (i32.const 1) (i32.sub (local.get $nn) (local.get $b))) (i32.const 1))))))
        (block $none (loop $one (br_if $none (i32.eqz (local.get $mask)))
          (local.set $j (i32.shl (i32.add (local.get $b) (i32.ctz (local.get $mask))) (i32.const 4))) (i32.store offset=0x1d180 (i32.shl (local.get $many) (i32.const 2)) (local.get $j))
          (v128.store offset=0x1d600 (i32.shl (local.get $many) (i32.const 4)) (v128.load offset=0x214000 (local.get $j))) (v128.store offset=0x1da00 (i32.shl (local.get $many) (i32.const 4)) (v128.load offset=0x394140 (local.get $j)))
          (local.set $many (i32.add (local.get $many) (i32.const 1))) (local.set $mask (i32.and (local.get $mask) (i32.sub (local.get $mask) (i32.const 1)))) (br $one)))
        (local.set $b (i32.add (local.get $b) (i32.const 16))) (br_if $sixteen (i32.and (i32.lt_s (local.get $b) (local.get $nn)) (i32.le_u (local.get $many) (i32.const 48)))))
      (br_if $chunk (i32.eqz (local.get $many)))
      ;; the last four are filled up with the last one: it comes out the same each time
      (block $even (loop $fill (br_if $even (i32.eqz (i32.and (local.get $many) (i32.const 3)))) (local.set $j (i32.shl (local.get $many) (i32.const 4)))
        (i32.store offset=0x1d180 (i32.shl (local.get $many) (i32.const 2)) (i32.load offset=0x1d17c (i32.shl (local.get $many) (i32.const 2))))
        (v128.store offset=0x1d600 (local.get $j) (v128.load offset=0x1d5f0 (local.get $j))) (v128.store offset=0x1da00 (local.get $j) (v128.load offset=0x1d9f0 (local.get $j))) (local.set $many (i32.add (local.get $many) (i32.const 1))) (br $fill)))))
    (local.set $end (i32.mul (i32.shr_u (local.get $many) (i32.const 2)) (i32.const 448)))
    ;; first pass: the seats. How far each is into its cell ($e), and into the cell of middles that holds it ($f, half a cell off)
    (local.set $g (i32.const 0)) (local.set $at (local.get $px)) (loop $seat
      (local.set $r0 (v128.load (local.get $at))) (local.set $r1 (v128.load offset=16 (local.get $at))) (local.set $r2 (v128.load offset=32 (local.get $at))) (local.set $r3 (v128.load offset=48 (local.get $at)))
      (local.set $t (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r0) (local.get $r1))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r2) (local.get $r3)))
      (local.set $x (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s))) (local.set $y (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)))
      (local.set $t (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r0) (local.get $r1))) (local.set $s (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r2) (local.get $r3)))
      (local.set $z (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s)))
      (v128.store offset=0x1de00 (local.get $g) (local.get $x)) (v128.store offset=0x1de10 (local.get $g) (local.get $y)) (v128.store offset=0x1de20 (local.get $g) (local.get $z)) (v128.store offset=0x1de30 (local.get $g) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)))
      (local.set $ix (f32x4.floor (local.get $x))) (local.set $e (f32x4.sub (local.get $x) (local.get $ix))) (local.set $mx (f32x4.lt (local.get $e) (local.get $half))) (local.set $f (f32x4.add (f32x4.sub (local.get $e) (local.get $half)) (v128.and (local.get $mx) (local.get $one))))
      (v128.store offset=0x1de40 (local.get $g) (local.get $e)) (v128.store offset=0x1de50 (local.get $g) (local.get $f))
      (local.set $iy (f32x4.floor (local.get $y))) (local.set $e (f32x4.sub (local.get $y) (local.get $iy))) (local.set $my (f32x4.lt (local.get $e) (local.get $half))) (local.set $f (f32x4.add (f32x4.sub (local.get $e) (local.get $half)) (v128.and (local.get $my) (local.get $one))))
      (v128.store offset=0x1de60 (local.get $g) (local.get $e)) (v128.store offset=0x1de70 (local.get $g) (local.get $f))
      (local.set $iz (f32x4.floor (local.get $z))) (local.set $e (f32x4.sub (local.get $z) (local.get $iz))) (local.set $mz (f32x4.lt (local.get $e) (local.get $half))) (local.set $f (f32x4.add (f32x4.sub (local.get $e) (local.get $half)) (v128.and (local.get $mz) (local.get $one))))
      (v128.store offset=0x1de80 (local.get $g) (local.get $e)) (v128.store offset=0x1de90 (local.get $g) (local.get $f))
      ;; the cells are counted in the last bits of a large number; where $f went round, the first middle is one cell back
      (local.set $t (i32x4.sub (f32x4.add (f32x4.add (f32x4.add (f32x4.mul (local.get $ix) (v128.const f32x4 8 8 8 8)) (v128.const f32x4 0x1p23 0x1p23 0x1p23 0x1p23)) (f32x4.mul (local.get $iy) (v128.load (i32.const 0x1d000)))) (f32x4.mul (local.get $iz) (v128.load (i32.const 0x1d010)))) (v128.const f32x4 0x1p23 0x1p23 0x1p23 0x1p23)))
      (local.set $my (v128.and (local.get $my) (v128.load (i32.const 0x1d060)))) (local.set $mz (v128.and (local.get $mz) (v128.load (i32.const 0x1d070)))) (local.set $t (i32x4.sub (i32x4.sub (local.get $t) (local.get $my)) (local.get $mz))) (v128.store offset=0x1deb0 (local.get $g) (local.get $t))
      (local.set $t (i32x4.sub (local.get $t) (v128.and (local.get $mx) (v128.const i32x4 8 8 8 8)))) (v128.store offset=0x1dec0 (local.get $g) (i32x4.add (local.get $t) (local.get $my))) (v128.store offset=0x1ded0 (local.get $g) (i32x4.add (local.get $t) (local.get $mz))) (v128.store offset=0x1dea0 (local.get $g) (i32x4.add (local.get $t) (local.get $t)))
      (local.set $at (i32.add (local.get $at) (i32.const 64))) (br_if $seat (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $end))))
    ;; the way through the water, the next three passes, is taken in stretches of records. Most often there is one, all of them; but
    ;; in the first sixty-four, and behind sixty-four with four of spray side by side, the spray is looked for and cut out
    (i32.store (i32.const 0x1fc00) (i32.const 0)) (i32.store (i32.const 0x1fc04) (local.get $end)) (i32.store (i32.const 0x1fc08) (local.get $end)) (local.set $way (i32.const 0x1fc00)) (local.set $thin (v128.load32_splat (i32.const 0x534)))
    (if (local.get $spray) (then (call $carry_spray (local.get $end) (local.get $pv))))
    (block $air (loop $stretch (local.set $from (i32.load (local.get $way))) (local.set $to (i32.load offset=4 (local.get $way))) (local.set $way (i32.add (local.get $way) (i32.const 8))) (br_if $air (i32.ge_u (local.get $from) (local.get $end)))
    ;; second pass: what the cells around them hold. The weights of the four rows along x, for four parcels each
    (local.set $g (local.get $from)) (loop $read
      (local.set $fx (v128.load offset=0x1de50 (local.get $g))) (local.set $gx (f32x4.sub (local.get $one) (local.get $fx))) (local.set $fy (v128.load offset=0x1de70 (local.get $g))) (local.set $gy (f32x4.sub (local.get $one) (local.get $fy))) (local.set $fz (v128.load offset=0x1de90 (local.get $g))) (local.set $gz (f32x4.sub (local.get $one) (local.get $fz)))
      (local.set $w0 (f32x4.mul (local.get $gy) (local.get $gz))) (local.set $w1 (f32x4.mul (local.get $fy) (local.get $gz))) (local.set $w2 (f32x4.mul (local.get $gy) (local.get $fz))) (local.set $w3 (f32x4.mul (local.get $fy) (local.get $fz)))
      ;; the eight middles: $m the water, $n the room left for it, row by row. A sum put down between the rows keeps the numbers of a row together
      (local.set $i0 (i32.load offset=0x1dea0 (local.get $g))) (local.set $i1 (i32.load offset=0x1dea4 (local.get $g))) (local.set $i2 (i32.load offset=0x1dea8 (local.get $g))) (local.set $i3 (i32.load offset=0x1deac (local.get $g)))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i0)) (v128.load offset=0xbd5680 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i2)) (v128.load offset=0xbd5680 (local.get $i3))))
      (local.set $e (f32x4.mul (local.get $gx) (local.get $w0))) (local.set $m (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e))) (local.set $n (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e)))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i0)) (v128.load offset=0xbd5690 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i2)) (v128.load offset=0xbd5690 (local.get $i3))))
      (local.set $e (f32x4.mul (local.get $fx) (local.get $w0))) (local.set $m (f32x4.add (local.get $m) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e))))
      (v128.store (i32.const 0x1d160) (local.get $m)) (v128.store (i32.const 0x1d170) (local.get $n))
      (local.set $i0 (i32.add (local.get $i0) (local.get $x16))) (local.set $i1 (i32.add (local.get $i1) (local.get $x16))) (local.set $i2 (i32.add (local.get $i2) (local.get $x16))) (local.set $i3 (i32.add (local.get $i3) (local.get $x16)))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i0)) (v128.load offset=0xbd5680 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i2)) (v128.load offset=0xbd5680 (local.get $i3))))
      (local.set $e (f32x4.mul (local.get $gx) (local.get $w1))) (local.set $m (f32x4.add (local.get $m) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e))))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i0)) (v128.load offset=0xbd5690 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i2)) (v128.load offset=0xbd5690 (local.get $i3))))
      (local.set $e (f32x4.mul (local.get $fx) (local.get $w1))) (local.set $m (f32x4.add (local.get $m) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e))))
      (v128.store (i32.const 0x1d160) (local.get $m)) (v128.store (i32.const 0x1d170) (local.get $n))
      (local.set $i0 (i32.add (local.get $i0) (local.get $zx16))) (local.set $i1 (i32.add (local.get $i1) (local.get $zx16))) (local.set $i2 (i32.add (local.get $i2) (local.get $zx16))) (local.set $i3 (i32.add (local.get $i3) (local.get $zx16)))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i0)) (v128.load offset=0xbd5680 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i2)) (v128.load offset=0xbd5680 (local.get $i3))))
      (local.set $e (f32x4.mul (local.get $gx) (local.get $w2))) (local.set $m (f32x4.add (local.get $m) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e))))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i0)) (v128.load offset=0xbd5690 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i2)) (v128.load offset=0xbd5690 (local.get $i3))))
      (local.set $e (f32x4.mul (local.get $fx) (local.get $w2))) (local.set $m (f32x4.add (local.get $m) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e))))
      (v128.store (i32.const 0x1d160) (local.get $m)) (v128.store (i32.const 0x1d170) (local.get $n))
      (local.set $i0 (i32.add (local.get $i0) (local.get $x16))) (local.set $i1 (i32.add (local.get $i1) (local.get $x16))) (local.set $i2 (i32.add (local.get $i2) (local.get $x16))) (local.set $i3 (i32.add (local.get $i3) (local.get $x16)))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i0)) (v128.load offset=0xbd5680 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i2)) (v128.load offset=0xbd5680 (local.get $i3))))
      (local.set $e (f32x4.mul (local.get $gx) (local.get $w3))) (local.set $m (f32x4.add (local.get $m) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e))))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i0)) (v128.load offset=0xbd5690 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i2)) (v128.load offset=0xbd5690 (local.get $i3))))
      (local.set $e (f32x4.mul (local.get $fx) (local.get $w3))) (local.set $m (f32x4.add (local.get $m) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e))))
      ;; how full it is there; $thin keeps the least
      (local.set $m (f32x4.div (local.get $m) (f32x4.pmax (local.get $n) (v128.const f32x4 0.05 0.05 0.05 0.05)))) (local.set $thin (f32x4.pmin (local.get $thin) (local.get $m))) (v128.store offset=0x1dfa0 (local.get $g) (local.get $m))
      ;; the faces across x: speed and change at the lower face and at the upper, one parcel after the other
      (local.set $j (i32.load offset=0x1deb0 (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1dee0 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0xed57c0 (local.get $j)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0xed57c0 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0xed57c0 (local.get $r)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0xed57c0 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w3) (local.get $w3)))))
      (local.set $j (i32.load offset=0x1deb4 (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1def0 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0xed57c0 (local.get $j)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0xed57c0 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0xed57c0 (local.get $r)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0xed57c0 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w3) (local.get $w3)))))
      (local.set $j (i32.load offset=0x1deb8 (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df00 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0xed57c0 (local.get $j)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0xed57c0 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0xed57c0 (local.get $r)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0xed57c0 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w3) (local.get $w3)))))
      (local.set $j (i32.load offset=0x1debc (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df10 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0xed57c0 (local.get $j)) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0xed57c0 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0xed57c0 (local.get $r)) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0xed57c0 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w3) (local.get $w3)))))
      ;; across y
      (local.set $fz (v128.load offset=0x1de90 (local.get $g))) (local.set $gz (f32x4.sub (local.get $one) (local.get $fz))) (local.set $ey (v128.load offset=0x1de60 (local.get $g))) (local.set $dy (f32x4.sub (local.get $one) (local.get $ey)))
      (local.set $w0 (f32x4.mul (local.get $dy) (local.get $gz))) (local.set $w1 (f32x4.mul (local.get $ey) (local.get $gz))) (local.set $w2 (f32x4.mul (local.get $dy) (local.get $fz))) (local.set $w3 (f32x4.mul (local.get $ey) (local.get $fz)))
      (local.set $j (i32.load offset=0x1dec0 (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df20 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0x1055900 (local.get $j)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0x1055900 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0x1055900 (local.get $r)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0x1055900 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w3) (local.get $w3)))))
      (local.set $j (i32.load offset=0x1dec4 (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df30 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0x1055900 (local.get $j)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0x1055900 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0x1055900 (local.get $r)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0x1055900 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w3) (local.get $w3)))))
      (local.set $j (i32.load offset=0x1dec8 (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df40 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0x1055900 (local.get $j)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0x1055900 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0x1055900 (local.get $r)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0x1055900 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w3) (local.get $w3)))))
      (local.set $j (i32.load offset=0x1decc (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df50 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0x1055900 (local.get $j)) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0x1055900 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0x1055900 (local.get $r)) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0x1055900 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w3) (local.get $w3)))))
      ;; across z
      (local.set $fy (v128.load offset=0x1de70 (local.get $g))) (local.set $gy (f32x4.sub (local.get $one) (local.get $fy))) (local.set $ez (v128.load offset=0x1de80 (local.get $g))) (local.set $dz (f32x4.sub (local.get $one) (local.get $ez)))
      (local.set $w0 (f32x4.mul (local.get $gy) (local.get $dz))) (local.set $w1 (f32x4.mul (local.get $fy) (local.get $dz))) (local.set $w2 (f32x4.mul (local.get $gy) (local.get $ez))) (local.set $w3 (f32x4.mul (local.get $fy) (local.get $ez)))
      (local.set $j (i32.load offset=0x1ded0 (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df60 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0x11d5a40 (local.get $j)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0x11d5a40 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0x11d5a40 (local.get $r)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0x11d5a40 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $w3) (local.get $w3)))))
      (local.set $j (i32.load offset=0x1ded4 (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df70 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0x11d5a40 (local.get $j)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0x11d5a40 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0x11d5a40 (local.get $r)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0x11d5a40 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $w3) (local.get $w3)))))
      (local.set $j (i32.load offset=0x1ded8 (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df80 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0x11d5a40 (local.get $j)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0x11d5a40 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0x11d5a40 (local.get $r)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0x11d5a40 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $w3) (local.get $w3)))))
      (local.set $j (i32.load offset=0x1dedc (local.get $g))) (local.set $r (i32.add (local.get $j) (local.get $z8)))
      (v128.store offset=0x1df90 (local.get $g) (f32x4.add (f32x4.add (f32x4.add (f32x4.add (v128.const i64x2 0 0) (f32x4.mul (v128.load offset=0x11d5a40 (local.get $j)) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w0) (local.get $w0)))) (f32x4.mul (v128.load offset=0x11d5a40 (i32.add (local.get $j) (local.get $x8))) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w1) (local.get $w1)))) (f32x4.mul (v128.load offset=0x11d5a40 (local.get $r)) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w2) (local.get $w2)))) (f32x4.mul (v128.load offset=0x11d5a40 (i32.add (local.get $r) (local.get $x8))) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $w3) (local.get $w3)))))
      (br_if $read (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $to))))
    ;; third pass: the change. $p is the water's speed, $q the parcel's own with the change; what it goes on with lies between them
    (local.set $g (local.get $from)) (local.set $av (i32.add (local.get $pv) (i32.div_u (local.get $from) (i32.const 7)))) (loop $change
      (local.set $r0 (v128.load (local.get $av))) (local.set $r1 (v128.load offset=16 (local.get $av))) (local.set $r2 (v128.load offset=32 (local.get $av))) (local.set $r3 (v128.load offset=48 (local.get $av)))
      (local.set $t (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r0) (local.get $r1))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r2) (local.get $r3)))
      (local.set $vx (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s))) (local.set $vy (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)))
      (local.set $vz (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r0) (local.get $r1)) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r2) (local.get $r3))))
      ;; along x: the four faces turned into lanes, then the place half a step on, held between the sides, and its seat
      (local.set $r0 (v128.load offset=0x1dee0 (local.get $g))) (local.set $r1 (v128.load offset=0x1def0 (local.get $g))) (local.set $r2 (v128.load offset=0x1df00 (local.get $g))) (local.set $r3 (v128.load offset=0x1df10 (local.get $g)))
      (local.set $t (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r0) (local.get $r1))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r2) (local.get $r3)))
      (local.set $r0 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r0) (local.get $r1))) (local.set $r2 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r2) (local.get $r3)))
      (local.set $e (v128.load offset=0x1de40 (local.get $g))) (local.set $f (f32x4.sub (local.get $one) (local.get $e)))
      (local.set $p (f32x4.add (f32x4.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s)) (local.get $f)) (f32x4.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $r0) (local.get $r2)) (local.get $e))))
      (local.set $q (f32x4.add (local.get $vx) (f32x4.add (f32x4.mul (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)) (local.get $f)) (f32x4.mul (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $r0) (local.get $r2)) (local.get $e)))))
      (local.set $t (f32x4.sub (local.get $q) (local.get $p))) (local.set $dd (f32x4.mul (local.get $t) (local.get $t))) (v128.store offset=0x1df00 (local.get $g) (f32x4.add (f32x4.mul (local.get $q) (v128.load (i32.const 0x1d0c0))) (f32x4.mul (local.get $p) (v128.load (i32.const 0x1d0d0)))))
      (local.set $x (f32x4.pmin (f32x4.pmax (f32x4.add (v128.load offset=0x1de00 (local.get $g)) (f32x4.mul (v128.load (i32.const 0x1d0b0)) (local.get $p))) (v128.load32_splat (i32.const 0x1d120))) (v128.load32_splat (i32.const 0x1d130)))) (local.set $t (f32x4.floor (local.get $x))) (local.set $s (f32x4.sub (local.get $x) (local.get $t))) (local.set $mx (f32x4.lt (local.get $s) (local.get $half)))
      (v128.store offset=0x1dee0 (local.get $g) (local.get $s)) (v128.store offset=0x1def0 (local.get $g) (f32x4.add (f32x4.sub (local.get $s) (local.get $half)) (v128.and (local.get $mx) (local.get $one))))
      (local.set $mx (v128.and (local.get $mx) (v128.const i32x4 4 4 4 4))) (local.set $n (f32x4.add (f32x4.mul (local.get $t) (v128.const f32x4 4 4 4 4)) (v128.const f32x4 0x1p23 0x1p23 0x1p23 0x1p23)))
      ;; along y
      (local.set $r0 (v128.load offset=0x1df20 (local.get $g))) (local.set $r1 (v128.load offset=0x1df30 (local.get $g))) (local.set $r2 (v128.load offset=0x1df40 (local.get $g))) (local.set $r3 (v128.load offset=0x1df50 (local.get $g)))
      (local.set $t (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r0) (local.get $r1))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r2) (local.get $r3)))
      (local.set $r0 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r0) (local.get $r1))) (local.set $r2 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r2) (local.get $r3)))
      (local.set $e (v128.load offset=0x1de50 (local.get $g))) (local.set $f (f32x4.sub (local.get $one) (local.get $e)))
      (local.set $p (f32x4.add (f32x4.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s)) (local.get $f)) (f32x4.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $r0) (local.get $r2)) (local.get $e))))
      (local.set $q (f32x4.add (local.get $vy) (f32x4.add (f32x4.mul (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)) (local.get $f)) (f32x4.mul (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $r0) (local.get $r2)) (local.get $e)))))
      (local.set $t (f32x4.sub (local.get $q) (local.get $p))) (local.set $dd (f32x4.add (local.get $dd) (f32x4.mul (local.get $t) (local.get $t)))) (v128.store offset=0x1df40 (local.get $g) (f32x4.add (f32x4.mul (local.get $q) (v128.load (i32.const 0x1d0c0))) (f32x4.mul (local.get $p) (v128.load (i32.const 0x1d0d0)))))
      (local.set $x (f32x4.pmin (f32x4.pmax (f32x4.add (v128.load offset=0x1de10 (local.get $g)) (f32x4.mul (v128.load (i32.const 0x1d0b0)) (local.get $p))) (v128.load32_splat (i32.const 0x1d120))) (v128.load32_splat (i32.const 0x1d134)))) (local.set $t (f32x4.floor (local.get $x))) (local.set $s (f32x4.sub (local.get $x) (local.get $t))) (local.set $my (f32x4.lt (local.get $s) (local.get $half)))
      (v128.store offset=0x1df20 (local.get $g) (local.get $s)) (v128.store offset=0x1df30 (local.get $g) (f32x4.add (f32x4.sub (local.get $s) (local.get $half)) (v128.and (local.get $my) (local.get $one))))
      (local.set $my (v128.and (local.get $my) (v128.load (i32.const 0x1d080)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (local.get $t) (v128.load (i32.const 0x1d020)))))
      ;; along z
      (local.set $r0 (v128.load offset=0x1df60 (local.get $g))) (local.set $r1 (v128.load offset=0x1df70 (local.get $g))) (local.set $r2 (v128.load offset=0x1df80 (local.get $g))) (local.set $r3 (v128.load offset=0x1df90 (local.get $g)))
      (local.set $t (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r0) (local.get $r1))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $r2) (local.get $r3)))
      (local.set $r0 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r0) (local.get $r1))) (local.set $r2 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $r2) (local.get $r3)))
      (local.set $p (f32x4.add (f32x4.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s)) (local.get $f)) (f32x4.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $r0) (local.get $r2)) (local.get $e))))
      (local.set $q (f32x4.add (local.get $vz) (f32x4.add (f32x4.mul (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)) (local.get $f)) (f32x4.mul (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $r0) (local.get $r2)) (local.get $e)))))
      (local.set $t (f32x4.sub (local.get $q) (local.get $p))) (local.set $dd (f32x4.add (local.get $dd) (f32x4.mul (local.get $t) (local.get $t)))) (v128.store offset=0x1df80 (local.get $g) (f32x4.add (f32x4.mul (local.get $q) (v128.load (i32.const 0x1d0c0))) (f32x4.mul (local.get $p) (v128.load (i32.const 0x1d0d0)))))
      (local.set $x (f32x4.pmin (f32x4.pmax (f32x4.add (v128.load offset=0x1de20 (local.get $g)) (f32x4.mul (v128.load (i32.const 0x1d0b0)) (local.get $p))) (v128.load32_splat (i32.const 0x1d120))) (v128.load32_splat (i32.const 0x1d138)))) (local.set $t (f32x4.floor (local.get $x))) (local.set $s (f32x4.sub (local.get $x) (local.get $t))) (local.set $mz (f32x4.lt (local.get $s) (local.get $half)))
      (v128.store offset=0x1df60 (local.get $g) (local.get $s)) (v128.store offset=0x1df70 (local.get $g) (f32x4.add (f32x4.sub (local.get $s) (local.get $half)) (v128.and (local.get $mz) (local.get $one))))
      (local.set $mz (v128.and (local.get $mz) (v128.load (i32.const 0x1d090)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (local.get $t) (v128.load (i32.const 0x1d030)))))
      (local.set $n (i32x4.sub (local.get $n) (v128.const f32x4 0x1p23 0x1p23 0x1p23 0x1p23))) (local.set $s (i32x4.sub (local.get $n) (local.get $mz))) (v128.store offset=0x1df10 (local.get $g) (i32x4.sub (local.get $s) (local.get $my))) (v128.store offset=0x1df50 (local.get $g) (i32x4.sub (local.get $s) (local.get $mx))) (v128.store offset=0x1df90 (local.get $g) (i32x4.sub (i32x4.sub (local.get $n) (local.get $mx)) (local.get $my)))
      ;; the air in it: more where its own speed and the water's differ, less with time; under a skin of water a quarter as much comes in
      (local.set $t (f32x4.mul (f32x4.pmax (f32x4.sub (f32x4.sqrt (local.get $dd)) (v128.load (i32.const 0x1d0e0))) (v128.const i64x2 0 0)) (f32x4.add (v128.and (f32x4.lt (v128.load offset=0x1dfa0 (local.get $g)) (v128.const f32x4 0.95 0.95 0.95 0.95)) (v128.const f32x4 0.75 0.75 0.75 0.75)) (v128.const f32x4 0.25 0.25 0.25 0.25)))) (local.set $a (v128.load offset=0x1de30 (local.get $g)))
      (v128.store offset=0x1de30 (local.get $g) (f32x4.pmin (f32x4.pmax (f32x4.sub (f32x4.add (local.get $a) (f32x4.mul (f32x4.mul (f32x4.mul (v128.load (i32.const 0x1d0f0)) (local.get $t)) (v128.load (i32.const 0x1d0a0))) (f32x4.sub (local.get $one) (local.get $a)))) (f32x4.mul (f32x4.mul (local.get $a) (v128.load (i32.const 0x1d100))) (v128.load (i32.const 0x1d0a0)))) (v128.const i64x2 0 0)) (local.get $one)))
      (local.set $av (i32.add (local.get $av) (i32.const 64))) (br_if $change (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $to))))
    ;; fourth pass: the whole step, with the speed half a step on. The sum of its rows begins without the referee's zero: added to a place, the sign of a zero is lost
    (local.set $g (local.get $from)) (local.set $step (v128.load (i32.const 0x1d0a0))) (loop $second
      ;; along x: the four rows of faces, $s at their lower end and $t at their upper
      (local.set $f (v128.load offset=0x1df30 (local.get $g))) (local.set $gy (f32x4.sub (local.get $one) (local.get $f))) (local.set $e (v128.load offset=0x1df70 (local.get $g))) (local.set $gz (f32x4.sub (local.get $one) (local.get $e)))
      (local.set $i0 (i32.load offset=0x1df10 (local.get $g))) (local.set $i1 (i32.load offset=0x1df14 (local.get $g))) (local.set $i2 (i32.load offset=0x1df18 (local.get $g))) (local.set $i3 (i32.load offset=0x1df1c (local.get $g)))
      (local.set $r0 (v128.load64_lane offset=0x2c18240 1 (local.get $i1) (v128.load64_zero offset=0x2c18240 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2c18240 1 (local.get $i3) (v128.load64_zero offset=0x2c18240 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $gy) (local.get $gz))) (local.set $s (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2))) (local.set $t (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2)))
      (local.set $i0 (i32.add (local.get $i0) (local.get $x4))) (local.set $i1 (i32.add (local.get $i1) (local.get $x4))) (local.set $i2 (i32.add (local.get $i2) (local.get $x4))) (local.set $i3 (i32.add (local.get $i3) (local.get $x4)))
      (local.set $r0 (v128.load64_lane offset=0x2c18240 1 (local.get $i1) (v128.load64_zero offset=0x2c18240 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2c18240 1 (local.get $i3) (v128.load64_zero offset=0x2c18240 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $f) (local.get $gz))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2))))
      (local.set $i0 (i32.add (local.get $i0) (local.get $zx4))) (local.set $i1 (i32.add (local.get $i1) (local.get $zx4))) (local.set $i2 (i32.add (local.get $i2) (local.get $zx4))) (local.set $i3 (i32.add (local.get $i3) (local.get $zx4)))
      (local.set $r0 (v128.load64_lane offset=0x2c18240 1 (local.get $i1) (v128.load64_zero offset=0x2c18240 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2c18240 1 (local.get $i3) (v128.load64_zero offset=0x2c18240 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $gy) (local.get $e))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2))))
      (local.set $i0 (i32.add (local.get $i0) (local.get $x4))) (local.set $i1 (i32.add (local.get $i1) (local.get $x4))) (local.set $i2 (i32.add (local.get $i2) (local.get $x4))) (local.set $i3 (i32.add (local.get $i3) (local.get $x4)))
      (local.set $r0 (v128.load64_lane offset=0x2c18240 1 (local.get $i1) (v128.load64_zero offset=0x2c18240 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2c18240 1 (local.get $i3) (v128.load64_zero offset=0x2c18240 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $f) (local.get $e))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2))))
      (local.set $e (v128.load offset=0x1dee0 (local.get $g))) (v128.store offset=0x1de40 (local.get $g) (f32x4.add (v128.load offset=0x1de00 (local.get $g)) (f32x4.mul (local.get $step) (f32x4.add (f32x4.mul (local.get $s) (f32x4.sub (local.get $one) (local.get $e))) (f32x4.mul (local.get $t) (local.get $e))))))
      ;; along y
      (local.set $f (v128.load offset=0x1df20 (local.get $g))) (local.set $gy (f32x4.sub (local.get $one) (local.get $f))) (local.set $e (v128.load offset=0x1df70 (local.get $g))) (local.set $gz (f32x4.sub (local.get $one) (local.get $e)))
      (local.set $i0 (i32.load offset=0x1df50 (local.get $g))) (local.set $i1 (i32.load offset=0x1df54 (local.get $g))) (local.set $i2 (i32.load offset=0x1df58 (local.get $g))) (local.set $i3 (i32.load offset=0x1df5c (local.get $g)))
      (local.set $r0 (v128.load64_lane offset=0x2cd8380 1 (local.get $i1) (v128.load64_zero offset=0x2cd8380 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2cd8380 1 (local.get $i3) (v128.load64_zero offset=0x2cd8380 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $gy) (local.get $gz))) (local.set $s (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2))) (local.set $t (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2)))
      (local.set $i0 (i32.add (local.get $i0) (local.get $x4))) (local.set $i1 (i32.add (local.get $i1) (local.get $x4))) (local.set $i2 (i32.add (local.get $i2) (local.get $x4))) (local.set $i3 (i32.add (local.get $i3) (local.get $x4)))
      (local.set $r0 (v128.load64_lane offset=0x2cd8380 1 (local.get $i1) (v128.load64_zero offset=0x2cd8380 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2cd8380 1 (local.get $i3) (v128.load64_zero offset=0x2cd8380 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $f) (local.get $gz))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2))))
      (local.set $i0 (i32.add (local.get $i0) (local.get $zx4))) (local.set $i1 (i32.add (local.get $i1) (local.get $zx4))) (local.set $i2 (i32.add (local.get $i2) (local.get $zx4))) (local.set $i3 (i32.add (local.get $i3) (local.get $zx4)))
      (local.set $r0 (v128.load64_lane offset=0x2cd8380 1 (local.get $i1) (v128.load64_zero offset=0x2cd8380 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2cd8380 1 (local.get $i3) (v128.load64_zero offset=0x2cd8380 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $gy) (local.get $e))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2))))
      (local.set $i0 (i32.add (local.get $i0) (local.get $x4))) (local.set $i1 (i32.add (local.get $i1) (local.get $x4))) (local.set $i2 (i32.add (local.get $i2) (local.get $x4))) (local.set $i3 (i32.add (local.get $i3) (local.get $x4)))
      (local.set $r0 (v128.load64_lane offset=0x2cd8380 1 (local.get $i1) (v128.load64_zero offset=0x2cd8380 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2cd8380 1 (local.get $i3) (v128.load64_zero offset=0x2cd8380 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $f) (local.get $e))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2))))
      (local.set $e (v128.load offset=0x1def0 (local.get $g))) (v128.store offset=0x1de50 (local.get $g) (f32x4.add (v128.load offset=0x1de10 (local.get $g)) (f32x4.mul (local.get $step) (f32x4.add (f32x4.mul (local.get $s) (f32x4.sub (local.get $one) (local.get $e))) (f32x4.mul (local.get $t) (local.get $e))))))
      ;; along z
      (local.set $f (v128.load offset=0x1df30 (local.get $g))) (local.set $gy (f32x4.sub (local.get $one) (local.get $f))) (local.set $e (v128.load offset=0x1df60 (local.get $g))) (local.set $gz (f32x4.sub (local.get $one) (local.get $e)))
      (local.set $i0 (i32.load offset=0x1df90 (local.get $g))) (local.set $i1 (i32.load offset=0x1df94 (local.get $g))) (local.set $i2 (i32.load offset=0x1df98 (local.get $g))) (local.set $i3 (i32.load offset=0x1df9c (local.get $g)))
      (local.set $r0 (v128.load64_lane offset=0x2d984c0 1 (local.get $i1) (v128.load64_zero offset=0x2d984c0 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2d984c0 1 (local.get $i3) (v128.load64_zero offset=0x2d984c0 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $gy) (local.get $gz))) (local.set $s (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2))) (local.set $t (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2)))
      (local.set $i0 (i32.add (local.get $i0) (local.get $x4))) (local.set $i1 (i32.add (local.get $i1) (local.get $x4))) (local.set $i2 (i32.add (local.get $i2) (local.get $x4))) (local.set $i3 (i32.add (local.get $i3) (local.get $x4)))
      (local.set $r0 (v128.load64_lane offset=0x2d984c0 1 (local.get $i1) (v128.load64_zero offset=0x2d984c0 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2d984c0 1 (local.get $i3) (v128.load64_zero offset=0x2d984c0 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $f) (local.get $gz))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2))))
      (local.set $i0 (i32.add (local.get $i0) (local.get $zx4))) (local.set $i1 (i32.add (local.get $i1) (local.get $zx4))) (local.set $i2 (i32.add (local.get $i2) (local.get $zx4))) (local.set $i3 (i32.add (local.get $i3) (local.get $zx4)))
      (local.set $r0 (v128.load64_lane offset=0x2d984c0 1 (local.get $i1) (v128.load64_zero offset=0x2d984c0 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2d984c0 1 (local.get $i3) (v128.load64_zero offset=0x2d984c0 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $gy) (local.get $e))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2))))
      (local.set $i0 (i32.add (local.get $i0) (local.get $x4))) (local.set $i1 (i32.add (local.get $i1) (local.get $x4))) (local.set $i2 (i32.add (local.get $i2) (local.get $x4))) (local.set $i3 (i32.add (local.get $i3) (local.get $x4)))
      (local.set $r0 (v128.load64_lane offset=0x2d984c0 1 (local.get $i1) (v128.load64_zero offset=0x2d984c0 (local.get $i0)))) (local.set $r1 (v128.load64_lane offset=0x2d984c0 1 (local.get $i3) (v128.load64_zero offset=0x2d984c0 (local.get $i2))))
      (local.set $r2 (f32x4.mul (local.get $f) (local.get $e))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $r0) (local.get $r1)) (local.get $r2)))) (local.set $t (f32x4.add (local.get $t) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $r0) (local.get $r1)) (local.get $r2))))
      (local.set $e (v128.load offset=0x1def0 (local.get $g))) (v128.store offset=0x1de60 (local.get $g) (f32x4.add (v128.load offset=0x1de20 (local.get $g)) (f32x4.mul (local.get $step) (f32x4.add (f32x4.mul (local.get $s) (f32x4.sub (local.get $one) (local.get $e))) (f32x4.mul (local.get $t) (local.get $e))))))
      (br_if $second (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $to))))
      (br $stretch)))
    ;; who is alone in the air falls freely instead. Of those, and of loose ice, who came past a shut side is dragged along it: these
    ;; are the first on the list of those taken one by one
    (local.set $near (i32.const 0)) (local.set $c (i32.or (local.get $spray) (v128.any_true (f32x4.lt (local.get $thin) (v128.load32_splat (i32.const 0x534))))))
    (local.set $spray (i32.const 0)) (if (local.get $c) (then (local.set $spray (call $carry_alone (local.get $end) (local.get $px) (local.get $pv)))))
    (if (i32.or (local.get $c) (local.get $odd)) (then (local.set $near (call $carry_held (local.get $end) (local.get $odd)))))
    ;; fifth pass: held between the sides; where one came past a side, a shut side takes the speed towards it
    (local.set $g (i32.const 0)) (local.set $at (local.get $px)) (local.set $av (local.get $pv)) (local.set $fast (v128.const i64x2 0 0)) (loop $hold
      (local.set $q (v128.load offset=0x1de40 (local.get $g))) (local.set $x (f32x4.pmin (f32x4.pmax (local.get $q) (v128.load32_splat (i32.const 0x1d120))) (v128.load32_splat (i32.const 0x1d130)))) (local.set $t (f32x4.ne (local.get $q) (local.get $x))) (local.set $s (local.get $t))
      (local.set $q (v128.load offset=0x1de50 (local.get $g))) (local.set $y (f32x4.pmin (f32x4.pmax (local.get $q) (v128.load32_splat (i32.const 0x1d120))) (v128.load32_splat (i32.const 0x1d134)))) (local.set $t (f32x4.ne (local.get $q) (local.get $y))) (local.set $s (v128.or (local.get $s) (local.get $t)))
      (local.set $q (v128.load offset=0x1de60 (local.get $g))) (local.set $z (f32x4.pmin (f32x4.pmax (local.get $q) (v128.load32_splat (i32.const 0x1d120))) (v128.load32_splat (i32.const 0x1d138)))) (local.set $t (f32x4.ne (local.get $q) (local.get $z))) (local.set $s (v128.or (local.get $s) (local.get $t)))
      (local.set $vx (v128.load offset=0x1df00 (local.get $g))) (local.set $vy (v128.load offset=0x1df40 (local.get $g))) (local.set $vz (v128.load offset=0x1df80 (local.get $g)))
      (if (v128.any_true (local.get $s)) (then
        (local.set $q (v128.load offset=0x1de40 (local.get $g))) (local.set $vx (f32x4.pmin (f32x4.pmax (local.get $vx) (v128.andnot (v128.const f32x4 -inf -inf -inf -inf) (f32x4.lt (local.get $q) (v128.load32_splat (i32.const 0x1d140))))) (v128.andnot (v128.const f32x4 inf inf inf inf) (f32x4.gt (local.get $q) (v128.load32_splat (i32.const 0x1d150))))))
        (local.set $q (v128.load offset=0x1de50 (local.get $g))) (local.set $vy (f32x4.pmin (f32x4.pmax (local.get $vy) (v128.andnot (v128.const f32x4 -inf -inf -inf -inf) (f32x4.lt (local.get $q) (v128.load32_splat (i32.const 0x1d144))))) (v128.andnot (v128.const f32x4 inf inf inf inf) (f32x4.gt (local.get $q) (v128.load32_splat (i32.const 0x1d154))))))
        (local.set $q (v128.load offset=0x1de60 (local.get $g))) (local.set $vz (f32x4.pmin (f32x4.pmax (local.get $vz) (v128.andnot (v128.const f32x4 -inf -inf -inf -inf) (f32x4.lt (local.get $q) (v128.load32_splat (i32.const 0x1d148))))) (v128.andnot (v128.const f32x4 inf inf inf inf) (f32x4.gt (local.get $q) (v128.load32_splat (i32.const 0x1d158))))))))
      ;; its cell there, and its speed squared; $fast keeps the most
      (local.set $t (f32x4.mul (local.get $vx) (local.get $vx))) (local.set $s (f32x4.add (f32x4.floor (local.get $x)) (v128.const f32x4 0x1p23 0x1p23 0x1p23 0x1p23)))
      (local.set $t (f32x4.add (local.get $t) (f32x4.mul (local.get $vy) (local.get $vy)))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (f32x4.floor (local.get $y)) (v128.load (i32.const 0x1d040)))))
      (local.set $t (f32x4.add (local.get $t) (f32x4.mul (local.get $vz) (local.get $vz)))) (local.set $s (f32x4.add (local.get $s) (f32x4.mul (f32x4.floor (local.get $z)) (v128.load (i32.const 0x1d050)))))
      (v128.store offset=0x1de70 (local.get $g) (i32x4.sub (local.get $s) (v128.const f32x4 0x1p23 0x1p23 0x1p23 0x1p23))) (v128.store offset=0x1dfb0 (local.get $g) (local.get $t)) (local.set $fast (f32x4.pmax (local.get $fast) (local.get $t)))
      ;; back into the parcels, place and air, speed and fullness
      (local.set $a (v128.load offset=0x1de30 (local.get $g))) (local.set $q (v128.load offset=0x1dfa0 (local.get $g)))
      (local.set $t (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $x) (local.get $y))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $z) (local.get $a)))
      (v128.store (local.get $at) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s))) (v128.store offset=16 (local.get $at) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)))
      (local.set $t (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $x) (local.get $y))) (local.set $s (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $z) (local.get $a)))
      (v128.store offset=32 (local.get $at) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s))) (v128.store offset=48 (local.get $at) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)))
      (local.set $t (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $vx) (local.get $vy))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $vz) (local.get $q)))
      (v128.store (local.get $av) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s))) (v128.store offset=16 (local.get $av) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)))
      (local.set $t (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $vx) (local.get $vy))) (local.set $s (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $vz) (local.get $q)))
      (v128.store offset=32 (local.get $av) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s))) (v128.store offset=48 (local.get $av) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s)))
      (local.set $at (i32.add (local.get $at) (i32.const 64))) (local.set $av (i32.add (local.get $av) (i32.const 64))) (br_if $hold (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $end))))
    (if (v128.any_true (f32x4.gt (local.get $fast) (v128.const f32x4 90000 90000 90000 90000))) (then (local.set $near (call $carry_fast (local.get $end) (local.get $near)))))
    ;; sixth pass: does anything reach into the cells of these four? Then a closer look, and who touches something goes on the list
    (local.set $g (i32.const 0)) (loop $sort
      (local.set $c (i32.load offset=0x1de70 (local.get $g))) (local.set $i0 (i32.load16_u offset=0xb75540 (i32.shl (local.get $c) (i32.const 1)))) (local.set $i1 (i32.load8_u offset=0xab5040 (local.get $c))) (local.set $i2 (i32.sub (i32.const 0x3d4ccccd) (i32.load offset=0xbd568c (i32.shl (local.get $c) (i32.const 4)))))
      (local.set $c (i32.load offset=0x1de74 (local.get $g))) (local.set $i0 (i32.or (local.get $i0) (i32.load16_u offset=0xb75540 (i32.shl (local.get $c) (i32.const 1))))) (local.set $i1 (i32.or (local.get $i1) (i32.load8_u offset=0xab5040 (local.get $c)))) (local.set $i2 (i32.or (local.get $i2) (i32.sub (i32.const 0x3d4ccccd) (i32.load offset=0xbd568c (i32.shl (local.get $c) (i32.const 4))))))
      (local.set $c (i32.load offset=0x1de78 (local.get $g))) (local.set $i0 (i32.or (local.get $i0) (i32.load16_u offset=0xb75540 (i32.shl (local.get $c) (i32.const 1))))) (local.set $i1 (i32.or (local.get $i1) (i32.load8_u offset=0xab5040 (local.get $c)))) (local.set $i2 (i32.or (local.get $i2) (i32.sub (i32.const 0x3d4ccccd) (i32.load offset=0xbd568c (i32.shl (local.get $c) (i32.const 4))))))
      (local.set $c (i32.load offset=0x1de7c (local.get $g))) (local.set $i0 (i32.or (local.get $i0) (i32.load16_u offset=0xb75540 (i32.shl (local.get $c) (i32.const 1))))) (local.set $i1 (i32.or (local.get $i1) (i32.load8_u offset=0xab5040 (local.get $c)))) (local.set $i2 (i32.or (local.get $i2) (i32.sub (i32.const 0x3d4ccccd) (i32.load offset=0xbd568c (i32.shl (local.get $c) (i32.const 4))))))
      (if (i32.or (i32.or (local.get $i0) (i32.and (local.get $i1) (i32.const 1))) (i32.shr_u (local.get $i2) (i32.const 31))) (then
        ;; how far the things reach is worked out when one comes near for the first time
        (if (i32.gt_u (local.get $i0) (local.get $reach)) (then (call $carry_reach) (local.set $reach (i32.const -1))))
        (local.set $j (call $carry_touch (local.get $g) (local.get $i0) (local.get $i1) (local.get $i2)))
        (block $none (loop $one (br_if $none (i32.eqz (local.get $j)))
          (i32.store offset=0x1d2c0 (local.get $near) (i32.add (local.get $g) (i32.shl (i32.ctz (local.get $j)) (i32.const 2)))) (local.set $near (i32.add (local.get $near) (i32.const 4)))
          (local.set $j (i32.and (local.get $j) (i32.sub (local.get $j) (i32.const 1)))) (br $one)))))
      (br_if $sort (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $end))))
    ;; the list, one by one; what it did to the speeds is looked up again
    (if (local.get $near)
      (then (call $carry_near (i32.add (i32.const 0x1d2c0) (local.get $near)) (local.get $px) (local.get $pv) (local.get $odd)) (local.set $g (i32.const 0)) (loop $fastest (local.set $vmax (f32x4.pmax (local.get $vmax) (v128.load offset=0x1dfb0 (local.get $g)))) (br_if $fastest (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $end)))))
      (else (local.set $vmax (f32x4.pmax (local.get $vmax) (local.get $fast)))))
    ;; those brought together go back to where they lay
    (if (local.get $odd) (then (local.set $g (i32.const 0)) (loop $home
      (local.set $j (i32.load offset=0x1d180 (i32.shr_u (local.get $g) (i32.const 2)))) (v128.store offset=0x214000 (local.get $j) (v128.load offset=0x1d600 (local.get $g))) (v128.store offset=0x394140 (local.get $j) (v128.load offset=0x1da00 (local.get $g)))
      (br_if $home (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 16))) (i32.shl (local.get $many) (i32.const 4)))))))
    (br $chunk)))
  ;; the fastest of all; and where a side is open, who left
  (local.set $vmax (f32x4.pmax (local.get $vmax) (i8x16.shuffle 4 5 6 7 0 1 2 3 12 13 14 15 8 9 10 11 (local.get $vmax) (local.get $vmax)))) (local.set $vmax (f32x4.pmax (local.get $vmax) (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $vmax) (local.get $vmax))))
  (f32.store (i32.const 0x43c) (f32.sqrt (f32x4.extract_lane 0 (local.get $vmax)))) (if (i32.eq (i32.load (i32.const 0x464)) (i32.const 63)) (then (return)))
  (call $carry_gone))

;; Spray: the records whose four were alone in the air a step ago, and still are. How full it is there is put down here, and
;; the stretches between them are listed, each from where up to where. One that begins at $end closes the list.
(func $carry_spray (param $end i32) (param $pv i32) (local $g i32) (local $at i32) (local $from i32) (local $k i32) (local $o i32) (local $x16 i32) (local $zx16 i32) (local $i0 i32) (local $i1 i32) (local $i2 i32) (local $i3 i32)
  (local $m v128) (local $n v128) (local $e v128) (local $w v128) (local $s v128) (local $t v128) (local $fx v128) (local $fy v128) (local $fz v128) (local $spray v128)
  (local.set $at (i32.const 0x1fc00)) (local.set $spray (v128.load32_splat (i32.const 0x534))) (local.set $x16 (i32.shl (i32.load (i32.const 0x450)) (i32.const 4))) (local.set $zx16 (i32.sub (i32.shl (i32.load (i32.const 0x45c)) (i32.const 4)) (local.get $x16)))
  (loop $next (block $water
    (br_if $water (f32.ge (f32x4.extract_lane 3 (f32x4.pmax (f32x4.pmax (v128.load (local.get $pv)) (v128.load offset=16 (local.get $pv))) (f32x4.pmax (v128.load offset=32 (local.get $pv)) (v128.load offset=48 (local.get $pv))))) (f32x4.extract_lane 0 (local.get $spray))))
    ;; the eight middles, row by row: $m the water, $n the room left for it
    (local.set $i0 (i32.load offset=0x1dea0 (local.get $g))) (local.set $i1 (i32.load offset=0x1dea4 (local.get $g))) (local.set $i2 (i32.load offset=0x1dea8 (local.get $g))) (local.set $i3 (i32.load offset=0x1deac (local.get $g)))
    (local.set $fx (v128.load offset=0x1de50 (local.get $g))) (local.set $fy (v128.load offset=0x1de70 (local.get $g))) (local.set $fz (v128.load offset=0x1de90 (local.get $g))) (local.set $m (v128.const i64x2 0 0)) (local.set $n (v128.const i64x2 0 0)) (local.set $k (i32.const 0))
    (loop $row
      (local.set $w (f32x4.mul (select (local.get $fy) (f32x4.sub (v128.const f32x4 1 1 1 1) (local.get $fy)) (i32.and (local.get $k) (i32.const 1))) (select (local.get $fz) (f32x4.sub (v128.const f32x4 1 1 1 1) (local.get $fz)) (i32.and (local.get $k) (i32.const 2)))))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i0)) (v128.load offset=0xbd5680 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5680 (local.get $i2)) (v128.load offset=0xbd5680 (local.get $i3))))
      (local.set $e (f32x4.mul (f32x4.sub (v128.const f32x4 1 1 1 1) (local.get $fx)) (local.get $w))) (local.set $m (f32x4.add (local.get $m) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e))))
      (local.set $t (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i0)) (v128.load offset=0xbd5690 (local.get $i1)))) (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0xbd5690 (local.get $i2)) (v128.load offset=0xbd5690 (local.get $i3))))
      (local.set $e (f32x4.mul (local.get $fx) (local.get $w))) (local.set $m (f32x4.add (local.get $m) (f32x4.mul (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $t) (local.get $s)) (local.get $e)))) (local.set $n (f32x4.add (local.get $n) (f32x4.mul (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $t) (local.get $s)) (local.get $e))))
      (local.set $k (i32.add (local.get $k) (i32.const 1))) (local.set $o (select (local.get $x16) (local.get $zx16) (i32.and (local.get $k) (i32.const 1))))
      (local.set $i0 (i32.add (local.get $i0) (local.get $o))) (local.set $i1 (i32.add (local.get $i1) (local.get $o))) (local.set $i2 (i32.add (local.get $i2) (local.get $o))) (local.set $i3 (i32.add (local.get $i3) (local.get $o)))
      (br_if $row (i32.lt_u (local.get $k) (i32.const 4))))
    (local.set $m (f32x4.div (local.get $m) (f32x4.pmax (local.get $n) (v128.const f32x4 0.05 0.05 0.05 0.05)))) (br_if $water (v128.any_true (f32x4.ge (local.get $m) (local.get $spray))))
    ;; all four: a stretch ends before them, and the next begins behind
    (v128.store offset=0x1dfa0 (local.get $g) (local.get $m)) (if (i32.lt_u (local.get $from) (local.get $g)) (then (i32.store (local.get $at) (local.get $from)) (i32.store offset=4 (local.get $at) (local.get $g)) (local.set $at (i32.add (local.get $at) (i32.const 8))))) (local.set $from (i32.add (local.get $g) (i32.const 448))))
    (local.set $pv (i32.add (local.get $pv) (i32.const 64))) (br_if $next (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $end))))
  (if (i32.lt_u (local.get $from) (local.get $end)) (then (i32.store (local.get $at) (local.get $from)) (i32.store offset=4 (local.get $at) (local.get $end)) (local.set $at (i32.add (local.get $at) (i32.const 8))))) (i32.store (local.get $at) (local.get $end)))
;; Those alone in the air, four at a time, whether others are among them or not. They fall freely, and keep the air they had.
;; Gives whether four of a record were.
(func $carry_alone (param $end i32) (param $px i32) (param $pv i32) (result i32) (local $spray i32) (local $g i32) (local $m v128) (local $a v128) (local $b v128) (local $c v128) (local $d v128) (local $s v128) (local $t v128) (local $u v128) (local $v v128) (local $w v128) (local $x v128) (local $y v128) (local $z v128) (local $r v128) (local $big v128) (local $dt v128)
  (local.set $big (v128.load32_splat (i32.const 0x49c))) (local.set $dt (v128.load (i32.const 0x1d0a0)))
  (loop $next
    (local.set $m (f32x4.lt (v128.load offset=0x1dfa0 (local.get $g)) (v128.load32_splat (i32.const 0x534))))
    (if (v128.any_true (local.get $m)) (then (local.set $spray (i32.or (local.get $spray) (i32x4.all_true (local.get $m))))
      ;; the speed they came with
      (local.set $a (v128.load (local.get $pv))) (local.set $b (v128.load offset=16 (local.get $pv))) (local.set $c (v128.load offset=32 (local.get $pv))) (local.set $d (v128.load offset=48 (local.get $pv)))
      (local.set $t (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a) (local.get $b))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $c) (local.get $d)))
      (local.set $u (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $t) (local.get $s))) (local.set $v (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $t) (local.get $s))) (local.set $w (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a) (local.get $b)) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $c) (local.get $d))))
      ;; the pull: the same everywhere, or towards a middle; within its ball it grows on the way out, outside it falls with the square
      (local.set $x (v128.load32_splat (i32.const 0x490))) (local.set $y (v128.load32_splat (i32.const 0x494))) (local.set $z (v128.load32_splat (i32.const 0x498)))
      (if (f32.ne (f32x4.extract_lane 0 (local.get $big)) (f32.const 0)) (then
        (local.set $x (f32x4.sub (v128.load offset=0x1de00 (local.get $g)) (local.get $x))) (local.set $y (f32x4.sub (v128.load offset=0x1de10 (local.get $g)) (local.get $y))) (local.set $z (f32x4.sub (v128.load offset=0x1de20 (local.get $g)) (local.get $z)))
        (local.set $r (f32x4.pmax (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $x) (local.get $x)) (f32x4.mul (local.get $y) (local.get $y))) (f32x4.mul (local.get $z) (local.get $z)))) (v128.const f32x4 1e-3 1e-3 1e-3 1e-3))) (local.set $s (v128.load32_splat (i32.const 0x48c)))
        (local.set $s (v128.bitselect (f32x4.div (f32x4.mul (local.get $s) (local.get $r)) (local.get $big)) (f32x4.div (f32x4.mul (f32x4.mul (local.get $s) (local.get $big)) (local.get $big)) (f32x4.mul (local.get $r) (local.get $r))) (f32x4.lt (local.get $r) (local.get $big))))
        (local.set $s (f32x4.div (f32x4.neg (local.get $s)) (local.get $r))) (local.set $x (f32x4.mul (local.get $x) (local.get $s))) (local.set $y (f32x4.mul (local.get $y) (local.get $s))) (local.set $z (f32x4.mul (local.get $z) (local.get $s)))))
      (local.set $u (f32x4.add (local.get $u) (f32x4.mul (local.get $x) (local.get $dt)))) (local.set $v (f32x4.add (local.get $v) (f32x4.mul (local.get $y) (local.get $dt)))) (local.set $w (f32x4.add (local.get $w) (f32x4.mul (local.get $z) (local.get $dt))))
      (v128.store offset=0x1df00 (local.get $g) (v128.bitselect (local.get $u) (v128.load offset=0x1df00 (local.get $g)) (local.get $m))) (v128.store offset=0x1df40 (local.get $g) (v128.bitselect (local.get $v) (v128.load offset=0x1df40 (local.get $g)) (local.get $m))) (v128.store offset=0x1df80 (local.get $g) (v128.bitselect (local.get $w) (v128.load offset=0x1df80 (local.get $g)) (local.get $m)))
      (v128.store offset=0x1de40 (local.get $g) (v128.bitselect (f32x4.add (v128.load offset=0x1de00 (local.get $g)) (f32x4.mul (local.get $u) (local.get $dt))) (v128.load offset=0x1de40 (local.get $g)) (local.get $m)))
      (v128.store offset=0x1de50 (local.get $g) (v128.bitselect (f32x4.add (v128.load offset=0x1de10 (local.get $g)) (f32x4.mul (local.get $v) (local.get $dt))) (v128.load offset=0x1de50 (local.get $g)) (local.get $m)))
      (v128.store offset=0x1de60 (local.get $g) (v128.bitselect (f32x4.add (v128.load offset=0x1de20 (local.get $g)) (f32x4.mul (local.get $w) (local.get $dt))) (v128.load offset=0x1de60 (local.get $g)) (local.get $m)))
      (v128.store offset=0x1de30 (local.get $g) (v128.bitselect (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (v128.load (local.get $px)) (v128.load offset=16 (local.get $px))) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (v128.load offset=32 (local.get $px)) (v128.load offset=48 (local.get $px)))) (v128.load offset=0x1de30 (local.get $g)) (local.get $m)))))
    (local.set $px (i32.add (local.get $px) (i32.const 64))) (local.set $pv (i32.add (local.get $pv) (i32.const 64)))
    (br_if $next (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $end))))
  (local.get $spray))
;; The list of those taken one by one, a lane's address in the records each. The first on it: who came past a shut side and is
;; alone, or loose ice. $odd: there can be ice among them.
(func $carry_held (param $end i32) (param $odd i32) (result i32) (local $g i32) (local $i i32) (local $k i32) (local $p i32) (local $near i32)
  (loop $next
    (local.set $k (i32x4.bitmask (v128.or (v128.or (v128.or (f32x4.lt (v128.load offset=0x1de40 (local.get $g)) (v128.load32_splat (i32.const 0x1d140))) (f32x4.gt (v128.load offset=0x1de40 (local.get $g)) (v128.load32_splat (i32.const 0x1d150)))) (v128.or (f32x4.lt (v128.load offset=0x1de50 (local.get $g)) (v128.load32_splat (i32.const 0x1d144))) (f32x4.gt (v128.load offset=0x1de50 (local.get $g)) (v128.load32_splat (i32.const 0x1d154))))) (v128.or (f32x4.lt (v128.load offset=0x1de60 (local.get $g)) (v128.load32_splat (i32.const 0x1d148))) (f32x4.gt (v128.load offset=0x1de60 (local.get $g)) (v128.load32_splat (i32.const 0x1d158)))))))
    (block $none (loop $one (br_if $none (i32.eqz (local.get $k)))
      (local.set $p (i32.shl (i32.ctz (local.get $k)) (i32.const 2))) (local.set $k (i32.and (local.get $k) (i32.sub (local.get $k) (i32.const 1))))
      (if (i32.or (f32.lt (f32.load offset=0x1dfa0 (i32.add (local.get $g) (local.get $p))) (f32.load (i32.const 0x534)))
        (if (result i32) (local.get $odd) (then (i32.eq (i32.and (i32.load8_u offset=0x5d4500 (i32.shr_u (i32.load offset=0x1d180 (i32.add (local.get $i) (local.get $p))) (i32.const 4))) (i32.const 3)) (i32.const 2))) (else (i32.const 0))))
        (then (i32.store offset=0x1d2c0 (local.get $near) (i32.add (local.get $g) (local.get $p))) (local.set $near (i32.add (local.get $near) (i32.const 4)))))
      (br $one)))
    (local.set $i (i32.add (local.get $i) (i32.const 16)))
    (br_if $next (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 448))) (local.get $end))))
  (local.get $near))
;; faster than the grid can follow
(func $carry_fast (param $end i32) (param $near i32) (result i32) (local $p i32) (local $k i32)
  (loop $next
    (if (f32.gt (f32.load offset=0x1dfb0 (local.get $p)) (f32.const 90000)) (then (i32.store offset=0x1d2c0 (local.get $near) (local.get $p)) (local.set $near (i32.add (local.get $near) (i32.const 4)))))
    (local.set $p (i32.add (local.get $p) (select (i32.const 4) (i32.const 436) (i32.and (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 3)))))
    (br_if $next (i32.lt_u (local.get $p) (local.get $end))))
  (local.get $near))
;; How far every thing reaches from its middle: four numbers each at 0x1fa00, its middle and the square of its reach and a bit.
(func $carry_reach (local $b i32) (local $m i32) (local $p i32) (local $e i32) (local $k i32) (local $r f32) (local $l f32) (local $u v128) (local $v v128) (local $w v128)
  (local.set $b (i32.const 1))
  (loop $thing
    (local.set $m (call $mover (local.get $b))) (local.set $r (f32.const 1e9))
    ;; what is not there, or whose rows are no clean turn, reaches everywhere: then the closer look decides
    (if (i32.load offset=224 (local.get $m)) (then
      (local.set $u (v128.load offset=64 (local.get $m))) (local.set $v (v128.load offset=80 (local.get $m))) (local.set $w (v128.load offset=96 (local.get $m)))
      (local.set $l (f32.add (f32.add (f32.abs (f32.sub (call $dot3 (local.get $u) (local.get $u)) (f32.const 1))) (f32.abs (f32.sub (call $dot3 (local.get $v) (local.get $v)) (f32.const 1)))) (f32.abs (f32.sub (call $dot3 (local.get $w) (local.get $w)) (f32.const 1)))))
      (local.set $l (f32.add (local.get $l) (f32.add (f32.add (f32.abs (call $dot3 (local.get $u) (local.get $v))) (f32.abs (call $dot3 (local.get $u) (local.get $w)))) (f32.abs (call $dot3 (local.get $v) (local.get $w))))))
      (if (f32.lt (local.get $l) (f32.const 1e-3)) (then
        (local.set $r (f32.const 0)) (local.set $p (i32.add (i32.const 0xe010) (i32.mul (i32.load offset=232 (local.get $m)) (i32.const 272)))) (local.set $e (i32.add (local.get $p) (i32.shl (i32.load (i32.sub (local.get $p) (i32.const 16))) (i32.const 5))))
        (block $out (loop $part (br_if $out (i32.ge_u (local.get $p) (local.get $e)))
          ;; a ball by its radius, a box by its corner; a flat side has no end
          (local.set $k (i32.load offset=12 (local.get $p)))
          (local.set $l (f32.add (call $len3 (v128.load (local.get $p))) (if (result f32) (local.get $k) (then (call $len3 (v128.load offset=16 (local.get $p)))) (else (f32.load offset=28 (local.get $p))))))
          (if (i32.gt_u (local.get $k) (i32.const 1)) (then (local.set $l (f32.const 1e9))))
          (local.set $r (call $mx (local.get $r) (local.get $l))) (local.set $p (i32.add (local.get $p) (i32.const 32))) (br $part)))
        (local.set $r (f32.add (f32.mul (f32.mul (local.get $r) (f32.load offset=172 (local.get $m))) (f32.const 1.003)) (f32.const 0.12)))))))
    (v128.store offset=0x1fa00 (i32.shl (local.get $b) (i32.const 4)) (f32x4.replace_lane 3 (v128.load (local.get $m)) (f32.mul (local.get $r) (local.get $r))))
    (br_if $thing (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25)))))
;; the lanes that can be nearer than $far to one of the parts from $p up to $e. No part is taken smaller than it is
(func $carry_in (param $p i32) (param $e i32) (param $x v128) (param $y v128) (param $z v128) (param $far v128) (result v128)
  (local $k i32) (local $u v128) (local $v v128) (local $w v128) (local $r v128) (local $in v128)
  (block $out (loop $part (br_if $out (i32.ge_u (local.get $p) (local.get $e)))
    (local.set $k (i32.load offset=12 (local.get $p)))
    (local.set $u (f32x4.sub (local.get $x) (v128.load32_splat (local.get $p)))) (local.set $v (f32x4.sub (local.get $y) (v128.load32_splat (i32.add (local.get $p) (i32.const 4))))) (local.set $w (f32x4.sub (local.get $z) (v128.load32_splat (i32.add (local.get $p) (i32.const 8)))))
    (if (i32.eq (local.get $k) (i32.const 1))
      ;; a box, its corners not rounded
      (then (local.set $r (v128.and (v128.and
        (f32x4.lt (f32x4.abs (local.get $u)) (f32x4.add (local.get $far) (v128.load32_splat (i32.add (local.get $p) (i32.const 16))))) (f32x4.lt (f32x4.abs (local.get $v)) (f32x4.add (local.get $far) (v128.load32_splat (i32.add (local.get $p) (i32.const 20)))))) (f32x4.lt (f32x4.abs (local.get $w)) (f32x4.add (local.get $far) (v128.load32_splat (i32.add (local.get $p) (i32.const 24))))))))
      (else (if (local.get $k)
        ;; a flat side
        (then (local.set $r (f32x4.lt (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (v128.load32_splat (i32.add (local.get $p) (i32.const 16)))) (f32x4.mul (local.get $v) (v128.load32_splat (i32.add (local.get $p) (i32.const 20))))) (f32x4.mul (local.get $w) (v128.load32_splat (i32.add (local.get $p) (i32.const 24))))) (local.get $far))))
        ;; a ball
        (else (local.set $r (f32x4.add (local.get $far) (v128.load32_splat (i32.add (local.get $p) (i32.const 28))))) (local.set $r (f32x4.lt (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (local.get $u)) (f32x4.mul (local.get $v) (local.get $v))) (f32x4.mul (local.get $w) (local.get $w))) (f32x4.mul (local.get $r) (local.get $r))))))))
    (local.set $in (v128.or (local.get $in) (local.get $r))) (local.set $p (i32.add (local.get $p) (i32.const 32))) (br $part)))
  (local.get $in))
;; Which of the four parcels of the record at $g touch something, one bit each. $things and $world say whether a thing or the
;; still world reaches into one of their cells, $ice under zero that some hold ice. Who is let through is weighed again, by the book.
(func $carry_touch (param $g i32) (param $things i32) (param $world i32) (param $ice i32) (result i32)
  (local $m i32) (local $p i32) (local $k i32) (local $many i64)
  (local $x v128) (local $y v128) (local $z v128) (local $hit v128) (local $u v128) (local $v v128) (local $w v128) (local $far v128) (local $a v128) (local $b v128) (local $c v128)
  (local.set $x (v128.load offset=0x1de40 (local.get $g))) (local.set $y (v128.load offset=0x1de50 (local.get $g))) (local.set $z (v128.load offset=0x1de60 (local.get $g)))
  (if (i32.and (local.get $world) (i32.const 1)) (then
    (local.set $hit (call $carry_in (i32.const 0x900) (i32.add (i32.const 0x900) (i32.shl (i32.load (i32.const 0x41c)) (i32.const 5))) (local.get $x) (local.get $y) (local.get $z) (v128.const f32x4 0.07 0.07 0.07 0.07)))))
  (if (local.get $things) (then
    ;; the things of the four cells, two bytes a cell; each is looked at once
    (local.set $many (i64x2.extract_lane 0
      (v128.load16_lane offset=0xb75540 3 (i32.shl (i32.load offset=0x1de7c (local.get $g)) (i32.const 1)) (v128.load16_lane offset=0xb75540 2 (i32.shl (i32.load offset=0x1de78 (local.get $g)) (i32.const 1))
        (v128.load16_lane offset=0xb75540 1 (i32.shl (i32.load offset=0x1de74 (local.get $g)) (i32.const 1)) (v128.load16_lane offset=0xb75540 0 (i32.shl (i32.load offset=0x1de70 (local.get $g)) (i32.const 1)) (v128.const i64x2 0 0)))))))
    (block $no (loop $thing (br_if $no (i64.eqz (local.get $many)))
      (local.set $k (i32.and (i32.wrap_i64 (i64.shr_u (local.get $many) (i64.and (i64.ctz (local.get $many)) (i64.const 56)))) (i32.const 255)))
      (local.set $many (i64.and (local.get $many) (i64x2.extract_lane 0 (i8x16.ne (i64x2.splat (local.get $many)) (i8x16.splat (local.get $k))))))
      ;; out of its reach altogether?
      (local.set $m (i32.add (i32.const 0x1fa00) (i32.shl (local.get $k) (i32.const 4))))
      (local.set $u (f32x4.sub (local.get $x) (v128.load32_splat (local.get $m)))) (local.set $v (f32x4.sub (local.get $y) (v128.load32_splat (i32.add (local.get $m) (i32.const 4))))) (local.set $w (f32x4.sub (local.get $z) (v128.load32_splat (i32.add (local.get $m) (i32.const 8)))))
      (br_if $thing (i32.eqz (v128.any_true (f32x4.lt (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (local.get $u)) (f32x4.mul (local.get $v) (local.get $v))) (f32x4.mul (local.get $w) (local.get $w))) (v128.load32_splat (i32.add (local.get $m) (i32.const 12)))))))
      ;; the places in its own axes and measure
      (local.set $m (call $mover (local.get $k))) (local.set $far (v128.load32_splat (i32.add (local.get $m) (i32.const 188))))
      (local.set $a (f32x4.mul (local.get $far) (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (v128.load32_splat (i32.add (local.get $m) (i32.const 64)))) (f32x4.mul (local.get $v) (v128.load32_splat (i32.add (local.get $m) (i32.const 80))))) (f32x4.mul (local.get $w) (v128.load32_splat (i32.add (local.get $m) (i32.const 96)))))))
      (local.set $b (f32x4.mul (local.get $far) (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (v128.load32_splat (i32.add (local.get $m) (i32.const 68)))) (f32x4.mul (local.get $v) (v128.load32_splat (i32.add (local.get $m) (i32.const 84))))) (f32x4.mul (local.get $w) (v128.load32_splat (i32.add (local.get $m) (i32.const 100)))))))
      (local.set $c (f32x4.mul (local.get $far) (f32x4.add (f32x4.add (f32x4.mul (local.get $u) (v128.load32_splat (i32.add (local.get $m) (i32.const 72)))) (f32x4.mul (local.get $v) (v128.load32_splat (i32.add (local.get $m) (i32.const 88))))) (f32x4.mul (local.get $w) (v128.load32_splat (i32.add (local.get $m) (i32.const 104)))))))
      (local.set $p (i32.add (i32.const 0xe010) (i32.mul (i32.load offset=232 (local.get $m)) (i32.const 272))))
      (local.set $hit (v128.or (local.get $hit) (call $carry_in (local.get $p) (i32.add (local.get $p) (i32.shl (i32.load (i32.sub (local.get $p) (i32.const 16))) (i32.const 5))) (local.get $a) (local.get $b) (local.get $c) (f32x4.mul (local.get $far) (v128.const f32x4 0.12 0.12 0.12 0.12)))))
      (br $thing)))))
  (local.set $k (i32x4.bitmask (local.get $hit)))
  (if (i32.lt_s (local.get $ice) (i32.const 0)) (then
    (local.set $k (i32.or (i32.or (local.get $k) (call $carry_iced (local.get $g))) (i32.or (i32.shl (call $carry_iced (i32.add (local.get $g) (i32.const 4))) (i32.const 1))
      (i32.or (i32.shl (call $carry_iced (i32.add (local.get $g) (i32.const 8))) (i32.const 2)) (i32.shl (call $carry_iced (i32.add (local.get $g) (i32.const 12))) (i32.const 3))))))))
  (local.get $k))
;; whether a parcel is in ice: its cell holds some, and between the eight middles there more than 0.55 is ice. $p is its lane
(func $carry_iced (param $p i32) (result i32) (local $x v128) (local $f v128) (local $j i32) (local $k i32) (local $nx i32) (local $a v128) (local $b v128)
  (if (i32.eqz (f32.gt (f32.load offset=0xbd568c (i32.shl (i32.load offset=0x1de70 (local.get $p)) (i32.const 4))) (f32.const 0.05))) (then (return (i32.const 0))))
  (local.set $x (f32x4.sub (f32x4.pmin (f32x4.pmax (v128.load32_lane offset=0x1de60 2 (local.get $p) (v128.load32_lane offset=0x1de50 1 (local.get $p) (v128.load32_zero offset=0x1de40 (local.get $p)))) (v128.load (i32.const 0x1d120))) (v128.load (i32.const 0x1d130))) (v128.const f32x4 0.5 0.5 0.5 0.5)))
  (local.set $f (f32x4.floor (local.get $x))) (local.set $j (i32.shl (call $cell (local.get $f)) (i32.const 4))) (local.set $f (f32x4.sub (local.get $x) (local.get $f))) (local.set $nx (i32.shl (i32.load (i32.const 0x450)) (i32.const 4))) (local.set $k (i32.add (local.get $j) (i32.shl (i32.load (i32.const 0x45c)) (i32.const 4))))
  ;; along x, then y, then z
  (local.set $a (v128.load32_lane offset=0xbd568c 3 (i32.add (local.get $k) (local.get $nx)) (v128.load32_lane offset=0xbd568c 2 (local.get $k) (v128.load32_lane offset=0xbd568c 1 (i32.add (local.get $j) (local.get $nx)) (v128.load32_zero offset=0xbd568c (local.get $j))))))
  (local.set $b (v128.load32_lane offset=0xbd569c 3 (i32.add (local.get $k) (local.get $nx)) (v128.load32_lane offset=0xbd569c 2 (local.get $k) (v128.load32_lane offset=0xbd569c 1 (i32.add (local.get $j) (local.get $nx)) (v128.load32_zero offset=0xbd569c (local.get $j))))))
  (local.set $a (f32x4.add (local.get $a) (f32x4.mul (f32x4.sub (local.get $b) (local.get $a)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $f) (local.get $f)))))
  (local.set $b (i8x16.shuffle 4 5 6 7 12 13 14 15 4 5 6 7 12 13 14 15 (local.get $a) (local.get $a))) (local.set $a (i8x16.shuffle 0 1 2 3 8 9 10 11 0 1 2 3 8 9 10 11 (local.get $a) (local.get $a)))
  (local.set $a (f32x4.add (local.get $a) (f32x4.mul (f32x4.sub (local.get $b) (local.get $a)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $f) (local.get $f)))))
  (f32.gt (f32.add (f32x4.extract_lane 0 (local.get $a)) (f32.mul (f32.sub (f32x4.extract_lane 1 (local.get $a)) (f32x4.extract_lane 0 (local.get $a))) (f32x4.extract_lane 2 (local.get $f)))) (f32.const 0.55)))

;; The parcels on the list up to $end, one by one and by the book: those dragged along a side, the fastest, and those that touch
;; something. $px and $pv say where the places and speeds of these sixty-four stand, $odd that they were brought together.
(func $carry_near (param $end i32) (param $px i32) (param $pv i32) (param $odd i32)
  (local $at i32) (local $p i32) (local $i i32) (local $c i32) (local $b i32) (local $bs i32) (local $k i32) (local $j i32) (local $e i32) (local $hold i32) (local $ice i32)
  (local $q v128) (local $v v128) (local $w v128) (local $u v128) (local $f v128) (local $x v128) (local $y v128)
  (local $a f32) (local $nd f32) (local $d f32) (local $g f32) (local $r f32) (local $f1 f32) (local $f2 f32) (local $t f32) (local $lo f32) (local $up f32)
  (local.set $at (i32.const 0x1d2c0))
  (loop $next
    ;; its lane, and its number among the sixty-four, times sixteen
    (local.set $p (i32.load (local.get $at))) (local.set $at (i32.add (local.get $at) (i32.const 4))) (local.set $i (i32.add (i32.shl (i32.div_u (local.get $p) (i32.const 448)) (i32.const 6)) (i32.shl (i32.and (local.get $p) (i32.const 15)) (i32.const 2))))
    (local.set $v (v128.load32_lane offset=0x1df80 2 (local.get $p) (v128.load32_lane offset=0x1df40 1 (local.get $p) (v128.load32_zero offset=0x1df00 (local.get $p))))) (local.set $a (f32.load offset=0x1de30 (local.get $p))) (local.set $nd (f32.load offset=0x1dfa0 (local.get $p)))
    (local.set $hold (i32.const 0)) (local.set $ice (i32.const 0)) (if (local.get $odd) (then (local.set $ice (i32.eq (i32.and (i32.load8_u offset=0x5d4500 (i32.shr_u (i32.load offset=0x1d180 (i32.shr_u (local.get $i) (i32.const 2))) (i32.const 4))) (i32.const 3)) (i32.const 2)))))
    (local.set $q (v128.load32_lane offset=0x1de60 2 (local.get $p) (v128.load32_lane offset=0x1de50 1 (local.get $p) (v128.load32_zero offset=0x1de40 (local.get $p))))) (local.set $c (i32.load offset=0x1de70 (local.get $p)))
    ;; the things that reach into its cell, the first before the second
    (local.set $bs (i32.load16_u offset=0xb75540 (i32.shl (local.get $c) (i32.const 1))))
    (block $free (loop $thing (br_if $free (i32.eqz (local.get $bs)))
      (local.set $b (i32.and (local.get $bs) (i32.const 255))) (local.set $bs (i32.shr_u (local.get $bs) (i32.const 8)))
      (local.set $d (f32.sub (call $gap (local.get $b) (local.get $q)) (f32.const 0.1)))
      (if (f32.lt (local.get $d) (f32.const 0)) (then
        (local.set $w (call $way (local.get $b) (local.get $q) (global.get $near))) (local.set $q (f32x4.add (local.get $q) (call $scale3 (local.get $w) (f32.neg (local.get $d)))))
        (local.set $r (call $dot3 (f32x4.sub (local.get $v) (call $speed_at (call $mover (i32.load offset=236 (call $mover (local.get $b)))) (local.get $q))) (local.get $w)))
        (if (f32.lt (local.get $r) (f32.const 0)) (then (local.set $v (f32x4.add (local.get $v) (call $scale3 (local.get $w) (f32.neg (local.get $r)))))))))
      (br $thing)))
    ;; out of the ice: down the slope of its share, to where half a cell is ice
    (block $dry (br_if $dry (i32.eqz (f32.gt (f32.load offset=0xbd568c (i32.shl (local.get $c) (i32.const 4))) (f32.const 0.05))))
      (local.set $x (f32x4.sub (f32x4.pmin (f32x4.pmax (local.get $q) (v128.load (i32.const 0x1d120))) (v128.load (i32.const 0x1d130))) (v128.const f32x4 0.5 0.5 0.5 0.5))) (local.set $y (f32x4.floor (local.get $x))) (local.set $f (f32x4.sub (local.get $x) (local.get $y)))
      (local.set $j (i32.shl (call $cell (local.get $y)) (i32.const 4))) (local.set $k (i32.add (local.get $j) (i32.shl (i32.load (i32.const 0x45c)) (i32.const 4)))) (local.set $e (i32.shl (i32.load (i32.const 0x450)) (i32.const 4)))
      ;; the ice of the eight middles: four rows, $x at the lower end and $y how much more at the upper; then $x at the place along x
      (local.set $x (v128.load32_lane offset=0xbd568c 3 (i32.add (local.get $k) (local.get $e)) (v128.load32_lane offset=0xbd568c 2 (local.get $k) (v128.load32_lane offset=0xbd568c 1 (i32.add (local.get $j) (local.get $e)) (v128.load32_zero offset=0xbd568c (local.get $j))))))
      (local.set $y (f32x4.sub (v128.load32_lane offset=0xbd569c 3 (i32.add (local.get $k) (local.get $e)) (v128.load32_lane offset=0xbd569c 2 (local.get $k) (v128.load32_lane offset=0xbd569c 1 (i32.add (local.get $j) (local.get $e)) (v128.load32_zero offset=0xbd569c (local.get $j))))) (local.get $x)))
      (local.set $f1 (f32x4.extract_lane 1 (local.get $f))) (local.set $f2 (f32x4.extract_lane 2 (local.get $f))) (local.set $x (f32x4.add (local.get $x) (f32x4.mul (local.get $y) (f32x4.splat (f32x4.extract_lane 0 (local.get $f))))))
      ;; $u: how much more the row further along y holds, below and above; then the ice below, above and at the place
      (local.set $u (f32x4.sub (i8x16.shuffle 4 5 6 7 12 13 14 15 4 5 6 7 12 13 14 15 (local.get $x) (local.get $x)) (i8x16.shuffle 0 1 2 3 8 9 10 11 0 1 2 3 8 9 10 11 (local.get $x) (local.get $x))))
      (local.set $lo (f32.add (f32x4.extract_lane 0 (local.get $x)) (f32.mul (f32x4.extract_lane 0 (local.get $u)) (local.get $f1)))) (local.set $up (f32.add (f32x4.extract_lane 2 (local.get $x)) (f32.mul (f32x4.extract_lane 1 (local.get $u)) (local.get $f1))))
      (local.set $t (f32.add (local.get $lo) (f32.mul (f32.sub (local.get $up) (local.get $lo)) (local.get $f2)))) (br_if $dry (f32.le (local.get $t) (f32.const 0.55)))
      ;; the slope: along z, along y, along x
      (local.set $g (f32.add (f32x4.extract_lane 0 (local.get $u)) (f32.mul (f32.sub (f32x4.extract_lane 1 (local.get $u)) (f32x4.extract_lane 0 (local.get $u))) (local.get $f2))))
      (local.set $x (f32x4.replace_lane 2 (f32x4.replace_lane 1 (v128.const f32x4 0 0 0 0) (local.get $g)) (f32.sub (local.get $up) (local.get $lo))))
      (local.set $lo (f32.add (f32x4.extract_lane 0 (local.get $y)) (f32.mul (f32.sub (f32x4.extract_lane 1 (local.get $y)) (f32x4.extract_lane 0 (local.get $y))) (local.get $f1))))
      (local.set $up (f32.add (f32x4.extract_lane 2 (local.get $y)) (f32.mul (f32.sub (f32x4.extract_lane 3 (local.get $y)) (f32x4.extract_lane 2 (local.get $y))) (local.get $f1))))
      (local.set $x (f32x4.replace_lane 0 (local.get $x) (f32.add (local.get $lo) (f32.mul (f32.sub (local.get $up) (local.get $lo)) (local.get $f2)))))
      (local.set $r (call $len3 (local.get $x))) (br_if $dry (f32.le (local.get $r) (f32.const 0.05)))
      ;; out, and no longer into it: the speed is weighed against the piece's own
      (local.set $w (call $scale3 (local.get $x) (f32.div (f32.const -1) (local.get $r))))
      (local.set $q (f32x4.add (local.get $q) (call $scale3 (local.get $w) (call $mn (f32.div (f32.sub (local.get $t) (f32.const 0.5)) (call $mx (local.get $r) (f32.const 0.4))) (f32.const 0.3)))))
      (local.set $b (i32.load8_u offset=0xb152c0 (local.get $c)))
      (local.set $r (call $dot3 (if (result v128) (local.get $b) (then (f32x4.sub (local.get $v) (call $speed_at (call $mover (local.get $b)) (local.get $q)))) (else (local.get $v))) (local.get $w)))
      (if (f32.lt (local.get $r) (f32.const 0)) (then (local.set $v (f32x4.add (local.get $v) (call $scale3 (local.get $w) (f32.neg (local.get $r))))))))
    ;; the still world: out of the part whose skin is nearest
    (if (i32.and (i32.load8_u offset=0xab5040 (local.get $c)) (i32.const 1)) (then
      (local.set $g (f32.const 1e9)) (local.set $k (i32.const 0x900)) (local.set $j (i32.const 0x900)) (local.set $e (i32.add (local.get $j) (i32.shl (i32.load (i32.const 0x41c)) (i32.const 5))))
      (block $out (loop $part (br_if $out (i32.ge_u (local.get $j) (local.get $e)))
        (local.set $d (call $part_gap (local.get $j) (local.get $q))) (if (f32.lt (local.get $d) (local.get $g)) (then (local.set $g (local.get $d)) (local.set $k (local.get $j))))
        (local.set $j (i32.add (local.get $j) (i32.const 32))) (br $part)))
      (local.set $d (f32.sub (local.get $g) (f32.const 0.05)))
      (if (f32.lt (local.get $d) (f32.const 0)) (then
        (local.set $w (call $part_way (local.get $k) (local.get $q))) (local.set $q (f32x4.add (local.get $q) (call $scale3 (local.get $w) (f32.neg (local.get $d))))) (local.set $hold (i32.const 1))
        (local.set $r (call $dot3 (local.get $v) (local.get $w))) (if (f32.lt (local.get $r) (f32.const 0)) (then (local.set $v (f32x4.add (local.get $v) (call $scale3 (local.get $w) (f32.neg (local.get $r)))))))))))
    ;; the sides: a shut one takes the speed towards it, an open one leaves it
    (local.set $x (f32x4.lt (local.get $q) (v128.load (i32.const 0x1d140)))) (local.set $y (f32x4.gt (local.get $q) (v128.load (i32.const 0x1d150)))) (local.set $hold (i32.or (local.get $hold) (v128.any_true (v128.or (local.get $x) (local.get $y)))))
    (local.set $v (f32x4.pmin (f32x4.pmax (local.get $v) (v128.andnot (v128.const f32x4 -inf -inf -inf -inf) (local.get $x))) (v128.andnot (v128.const f32x4 inf inf inf inf) (local.get $y))))
    (local.set $q (f32x4.pmin (f32x4.pmax (local.get $q) (v128.load (i32.const 0x1d120))) (v128.load (i32.const 0x1d130))))
    ;; a thin film drags on the still world and on a shut side, and loose ice more; nothing is faster than the grid can follow
    (if (i32.and (local.get $hold) (i32.or (f32.lt (local.get $nd) (f32.load (i32.const 0x534))) (local.get $ice))) (then (local.set $v (call $scale3 (local.get $v) (select (f32.const 0.75) (f32.const 0.92) (local.get $ice))))))
    (local.set $r (call $dot3 (local.get $v) (local.get $v)))
    (if (f32.gt (local.get $r) (f32.const 90000)) (then (local.set $v (call $scale3 (local.get $v) (f32.div (f32.const 300) (f32.sqrt (local.get $r))))) (local.set $r (call $dot3 (local.get $v) (local.get $v)))))
    (v128.store (i32.add (local.get $px) (local.get $i)) (f32x4.replace_lane 3 (local.get $q) (local.get $a))) (v128.store (i32.add (local.get $pv) (local.get $i)) (f32x4.replace_lane 3 (local.get $v) (local.get $nd))) (f32.store offset=0x1dfb0 (local.get $p) (local.get $r))
    (br_if $next (i32.lt_u (local.get $at) (local.get $end)))))

;; What reached an open side is gone, and the last parcel takes its place.
(func $carry_gone (local $i i32) (local $at i32) (local $stop i32) (local $lo v128) (local $hi v128) (local $a v128) (local $b v128) (local $q v128)
  ;; the ends that take; a shut side takes nothing
  (local.set $lo (v128.bitselect (v128.const f32x4 -inf -inf -inf -inf) (v128.const f32x4 2.02 2.02 2.02 -inf) (f32x4.gt (v128.load (i32.const 0x1d140)) (v128.const f32x4 -inf -inf -inf inf))))
  (local.set $hi (v128.bitselect (v128.const f32x4 inf inf inf inf) (f32x4.sub (v128.load (i32.const 0x1d130)) (v128.const f32x4 0.01 0.01 0.01 -inf)) (f32x4.lt (v128.load (i32.const 0x1d150)) (v128.const f32x4 inf inf inf -inf))))
  (block $end (loop $next
    ;; sixteen at once, as long as the least and the most of them stay clear of the ends
    (block $look (loop $sixteen
      (br_if $look (i32.gt_s (i32.add (local.get $i) (i32.const 16)) (i32.load (i32.const 0x400)))) (local.set $at (i32.shl (local.get $i) (i32.const 4)))
      (local.set $a (v128.const f32x4 inf inf inf inf)) (local.set $b (v128.const f32x4 -inf -inf -inf -inf)) (local.set $stop (i32.add (local.get $at) (i32.const 256)))
      (loop $four
        (local.set $q (v128.load offset=0x214000 (local.get $at))) (local.set $a (f32x4.pmin (local.get $a) (local.get $q))) (local.set $b (f32x4.pmax (local.get $b) (local.get $q)))
        (local.set $q (v128.load offset=0x214010 (local.get $at))) (local.set $a (f32x4.pmin (local.get $a) (local.get $q))) (local.set $b (f32x4.pmax (local.get $b) (local.get $q)))
        (local.set $q (v128.load offset=0x214020 (local.get $at))) (local.set $a (f32x4.pmin (local.get $a) (local.get $q))) (local.set $b (f32x4.pmax (local.get $b) (local.get $q)))
        (local.set $q (v128.load offset=0x214030 (local.get $at))) (local.set $a (f32x4.pmin (local.get $a) (local.get $q))) (local.set $b (f32x4.pmax (local.get $b) (local.get $q)))
        (br_if $four (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 64))) (local.get $stop))))
      (br_if $look (v128.any_true (v128.or (f32x4.le (local.get $a) (local.get $lo)) (f32x4.ge (local.get $b) (local.get $hi)))))
      (local.set $i (i32.add (local.get $i) (i32.const 16))) (br $sixteen)))
    ;; then one by one; the one that comes into the place is looked at too
    (local.set $stop (i32.add (local.get $i) (i32.const 16)))
    (loop $one
      (br_if $end (i32.ge_s (local.get $i) (i32.load (i32.const 0x400)))) (local.set $q (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4))))
      (if (i32.and (v128.any_true (v128.or (f32x4.le (local.get $q) (local.get $lo)) (f32x4.ge (local.get $q) (local.get $hi)))) (i32.ne (i32.and (i32.load8_u offset=0x5d4500 (local.get $i)) (i32.const 3)) (i32.const 3)))
        (then (i64.store (i32.const 0x5b0) (i64.add (i64.load (i32.const 0x5b0)) (i64.const 1))) (call $take (local.get $i)))
        (else (local.set $i (i32.add (local.get $i) (i32.const 1)))))
      (br_if $one (i32.lt_s (local.get $i) (local.get $stop))))
    (br $next))))
