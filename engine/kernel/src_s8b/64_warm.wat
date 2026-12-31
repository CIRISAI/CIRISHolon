;; =====================================================================================================
;; 64_warm.wat -- tier S8a, call 14, heat goes round.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Heat goes from what is warm to what is cold: between cells, among the parcels of a cell, between a cell and the
;;   air at its open sides, between a thing and the water, the ice and the air round it, and from steam to what it is
;;   in. A tool warms or cools the parcels in reach. Heat is counted in whole numbers, so what one gives another gets.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): water and things have temperatures, and spots heat or cool. The gate
;;   P3 holds its bits and P4 what it changed; P5 adds all the heat up again and finds none owed.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly.
;;   $warm_tools, $warm_cells, $warm_share, $warm_parcels, $warm_skin and $warm_air hand heat on in whole numbers.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 14, and the boil's curve after its table; a parcel's temperature of B4; of B3
;;   the laws 5, 6, 13 to 18, 27, 28 and 33, and 7 to 11 through the numbers made of them.
;; REFEREE. holon-splash-ref/src/heat.rs, `Splash::warm`, `boil`, `film`; and, written out, body.rs, `Splash::gap`,
;;   state.rs, `temp` and `thing_temp`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: ph; pt, the place of a parcel's cell until $warm_parcels comes by, then its temperature after the tools;
;;   cn and ts, how many parcels of water and ice a cell has and their mean temperature; hl and hr, the stretch of
;;   each row that holds heat; hq, the heat that waits in a cell; hs, what each of its parcels gets; hot (0x428); the
;;   books' air and tool (0x590, 0x598); of a thing its heat (208), what it has gathered for steam (216), its fizz
;;   (252), set to 0, and the votes of its skin (288). Reads: px, pk, pl, ty, nm, tools, shapes, mv, law, the boil's
;;   table (0x700); n, nx, ny, nz, sz, frame, lm, lv, hb, ici, icw, ics.
;;   Working room, 0x1d000 to 0x23a40. A cell's place is counted in bytes here, four a cell.
;;     0x1d000 four temperatures, later four cells' places; 0x1d010 what the four parcels get from the mean of their
;;     cell; 0x1d020 their heat with that and the cell's share
;;     0x1d3e0 the first row with parcels, 0x1d3e4 the last; 0x1d3f0 1, if one near a thing held more than water can
;;     0x1d000 + 1024 b the parcels that wait at thing b (1 to 24), 256 numbers at most
;;     0x23400 + 64 b of thing b: 0 the end of its list, 4 its temperature, 8 and 12 what it gives ice and water for a
;;     kelvin, 16 its film, the share of its heat that goes to steam
;;
;; CALLS.     $clamp, $mover (10_sums.wat).
;; CALLED BY. 99_calls.wat: $c_warm.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (lost_thing, row_end, left_pays, old_heat, air_sign,
;;            last_tool_warms, last_thing_air, last_thing_skin, slanting_skin, boil_beside, dry_rows, still_hot,
;;            cold_share, heat_of_none, first_alone).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   It works where the count of steps is even, and for two steps. The order: tools, cells and air, shares, parcels
;;   with the skins of things, things to the air. A tool sees what the tool before it left.
;;   A temperature is law 5 and three slopes, added in their order; a cell's are added in the order of its parcels.
;;   Each amount is cut to a whole number once, taken here and given there, so sums of heat come in any order.
;;   The lower of two cells works out their trade, so all that a cell gets is there when its turn ends, and is shared
;;   out in the same sweep. In a cell without parcels hs keeps its old number. Lanes past the last parcel lay nothing
;;   in a cell and keep their heat. hot is 1 where water or ice ends with more heat than water can hold, else 0.
;;   A thing trades with its parcels in their order, at its temperature of that moment, heat over capacity in f64. A
;;   full list is worked off at once and keeps that order. What it gives the air goes by its temperature before that.
;;
;; CONSTANTS. 256 counts to a J/kg. 0.6: a tool gives that share less at the rim of its reach; and the most of a
;;   skin's heat that goes to steam, from none at 60 K over the boil up to that 140 K higher. 0.8 cells: how far from
;;   its skin a thing trades. 250,000,000 counts: the most that a cell gives a parcel at once, or takes. 1e9 cells: a
;;   gap wider than any. 2^21: added to a cell's number it leaves the place in bytes in an f32's last bits.
;; =====================================================================================================

;; how much faster than still water a skin gives heat, $s over the boil: straight lines between the points of the table
(func $warm_boil (param $s f32) (result f32) (local $k i32)
  (local.set $k (i32.const 0x708))
  (block $end (loop $next (br_if $end (i32.eqz (i32.and (i32.lt_u (local.get $k) (i32.const 0x758)) (f32.ge (local.get $s) (f32.load (local.get $k))))))
    (local.set $k (i32.add (local.get $k) (i32.const 8))) (br $next)))
  (local.set $k (i32.sub (local.get $k) (i32.const 8)))
  (f32.add (f32.load offset=4 (local.get $k)) (f32.mul (f32.sub (f32.load offset=12 (local.get $k)) (f32.load offset=4 (local.get $k)))
    (f32.div (f32.sub (local.get $s) (f32.load (local.get $k))) (f32.sub (f32.load offset=8 (local.get $k)) (f32.load (local.get $k)))))))
;; the share of a hot skin's heat that goes straight to steam
(func $warm_film (param $s f32) (result f32)
  (f32.mul (call $clamp (f32.mul (f32.sub (local.get $s) (f32.const 60)) (f32.div (f32.const 1) (f32.const 140))) (f32.const 0) (f32.const 1)) (f32.const 0.6)))

;; what is held at a spot: heat to the parcels in its reach, up to its warmest or down to its coldest. Four parcels at once
(func $warm_tools (param $hdt f32)
  (local $t i32) (local $i i32) (local $n i32) (local $a v128) (local $b v128) (local $c v128) (local $d v128) (local $x v128) (local $y v128) (local $z v128) (local $r2 v128) (local $e v128) (local $far v128) (local $q v128) (local $h v128) (local $sum v128) (local $r f32)
  (local.set $n (i32.load (i32.const 0x400))) (if (i32.eqz (local.get $n)) (then (return))) (local.set $t (i32.const 0x600))
  (loop $tools
    (if (i32.eqz (f32.le (local.tee $r (f32.load offset=12 (local.get $t))) (f32.const 0))) (then
      (local.set $r2 (f32x4.splat (f32.mul (local.get $r) (local.get $r)))) (local.set $i (i32.const 0))
      (loop $four
        (local.set $a (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4)))) (local.set $b (v128.load offset=0x214010 (i32.shl (local.get $i) (i32.const 4))))
        (local.set $c (v128.load offset=0x214020 (i32.shl (local.get $i) (i32.const 4)))) (local.set $d (v128.load offset=0x214030 (i32.shl (local.get $i) (i32.const 4))))
        (local.set $x (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a) (local.get $b))) (local.set $y (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $c) (local.get $d)))
        (local.set $z (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a) (local.get $b)) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $c) (local.get $d))))
        (local.set $a (f32x4.sub (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y)) (v128.load32_splat (local.get $t))))
        (local.set $b (f32x4.sub (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)) (v128.load32_splat offset=4 (local.get $t))))
        (local.set $c (f32x4.sub (local.get $z) (v128.load32_splat offset=8 (local.get $t))))
        (local.set $e (f32x4.add (f32x4.add (f32x4.mul (local.get $a) (local.get $a)) (f32x4.mul (local.get $b) (local.get $b))) (f32x4.mul (local.get $c) (local.get $c))))
        (local.set $far (f32x4.gt (local.get $e) (local.get $r2)))
        (if (i32.eqz (i32x4.all_true (local.get $far))) (then
          (local.set $far (v128.or (local.get $far) (i32x4.ge_s (v128.const i32x4 0 1 2 3) (i32x4.splat (i32.sub (local.get $n) (local.get $i))))))
          (local.set $q (i32x4.trunc_sat_f32x4_s (f32x4.mul (f32x4.mul (v128.load32_splat offset=16 (local.get $t)) (f32x4.sub (v128.const f32x4 1 1 1 1) (f32x4.mul (v128.const f32x4 0.6 0.6 0.6 0.6) (f32x4.div (local.get $e) (local.get $r2))))) (f32x4.splat (local.get $hdt)))))
          (local.set $h (v128.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2)))) (local.set $a (i32x4.add (local.get $h) (local.get $q)))
          (local.set $a (v128.bitselect (i32x4.max_s (local.get $a) (i32x4.min_s (v128.load32_splat offset=20 (local.get $t)) (local.get $h))) (i32x4.min_s (local.get $a) (i32x4.max_s (v128.load32_splat offset=24 (local.get $t)) (local.get $h))) (i32x4.lt_s (local.get $q) (v128.const i64x2 0 0))))
          (local.set $a (v128.bitselect (local.get $h) (local.get $a) (local.get $far))) (v128.store offset=0x514280 (i32.shl (local.get $i) (i32.const 2)) (local.get $a))
          (local.set $a (i32x4.sub (local.get $a) (local.get $h))) (local.set $sum (i64x2.add (local.get $sum) (i64x2.add (i64x2.extend_low_i32x4_s (local.get $a)) (i64x2.extend_high_i32x4_s (local.get $a)))))))
        (br_if $four (i32.lt_s (local.tee $i (i32.add (local.get $i) (i32.const 4))) (local.get $n))))))
    (br_if $tools (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 32))) (i32.const 0x680))))
  (i64.store (i32.const 0x598) (i64.add (i64.load (i32.const 0x598)) (i64.add (i64x2.extract_lane 0 (local.get $sum)) (i64x2.extract_lane 1 (local.get $sum))))))

;; the cells that held heat are wiped, and the parcels lay their number and their temperatures in their cells, each in its turn.
;; A parcel's cell stays in the place of its temperature until $warm_parcels comes by
(func $warm_lay
  (local $n i32) (local $r i32) (local $i i32) (local $j i32) (local $o i32) (local $e i32) (local $h i32) (local $nx i32) (local $a i32) (local $b i32) (local $c i32) (local $d i32)
  (local $x v128) (local $y v128) (local $z v128) (local $w v128) (local $u v128) (local $v v128) (local $t v128) (local $wx v128) (local $wy v128)
  (local $tm v128) (local $lm v128) (local $hb v128) (local $hv v128) (local $ici v128) (local $icw v128) (local $ics v128) (local $lo v128) (local $hi v128)
  (local.set $n (i32.load (i32.const 0x400))) (local.set $nx (i32.shl (i32.load (i32.const 0x450)) (i32.const 2))) (local.set $e (i32.mul (i32.load (i32.const 0x454)) (i32.load (i32.const 0x458))))
  (loop $rows
    (if (v128.any_true (v128.load offset=0x40000 (local.get $r))) (then (loop $one
        (if (local.tee $h (i32.load8_u offset=0x40000 (local.get $r))) (then
          (local.set $a (i32.add (local.get $o) (i32.shl (i32.load8_u offset=0x3c000 (local.get $r)) (i32.const 2)))) (local.set $h (i32.add (local.get $o) (i32.shl (local.get $h) (i32.const 2))))
          (loop $wipe (v128.store offset=0x3759500 (local.get $a) (v128.const i64x2 0 0)) (v128.store offset=0x35d9280 (local.get $a) (v128.const i64x2 0 0)) (br_if $wipe (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 16))) (local.get $h))))))
        (local.set $o (i32.add (local.get $o) (local.get $nx)))
        (br_if $one (i32.and (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $e)) (i32.ne (i32.and (local.get $r) (i32.const 15)) (i32.const 0))))))
      (else (local.set $r (i32.add (local.get $r) (i32.const 16))) (local.set $o (i32.add (local.get $o) (i32.shl (local.get $nx) (i32.const 4)))))) ;; sixteen rows without heat
    (br_if $rows (i32.lt_u (local.get $r) (local.get $e))))
  (i64.store (i32.const 0x1d3e0) (i64.const 0)) (if (i32.eqz (local.get $n)) (then (return))) (local.set $lo (v128.const i32x4 -1 -1 -1 -1))
  (local.set $tm (v128.load32_splat (i32.const 0x4d4))) (local.set $lm (v128.load32_splat (i32.const 0x480))) (local.set $hb (v128.load32_splat (i32.const 0x488))) (local.set $hv (i32x4.add (local.get $hb) (v128.load32_splat (i32.const 0x484))))
  (local.set $ici (v128.load32_splat (i32.const 0x474))) (local.set $icw (v128.load32_splat (i32.const 0x478))) (local.set $ics (v128.load32_splat (i32.const 0x47c)))
  (local.set $wx (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x450)))) (local.set $wy (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x45c))))
  (loop $four
    ;; three slopes and two flats, added: four temperatures
    (local.set $h (i32.shl (local.get $i) (i32.const 2))) (local.set $u (v128.load offset=0x514280 (local.get $h)))
    (local.set $t (f32x4.add (f32x4.add (f32x4.add (local.get $tm)
        (f32x4.mul (f32x4.convert_i32x4_s (i32x4.min_s (i32x4.add (local.get $u) (local.get $lm)) (v128.const i64x2 0 0))) (local.get $ici)))
        (f32x4.mul (f32x4.convert_i32x4_s (i32x4.min_s (i32x4.max_s (local.get $u) (v128.const i64x2 0 0)) (local.get $hb))) (local.get $icw)))
        (f32x4.mul (f32x4.convert_i32x4_s (i32x4.max_s (i32x4.sub (local.get $u) (local.get $hv)) (v128.const i64x2 0 0))) (local.get $ics))))
    ;; four cells: whole numbers below 2^21, added to 2^21, lie two bits up in the number's last 23
    (local.set $o (i32.shl (local.get $i) (i32.const 4)))
    (local.set $x (v128.load offset=0x214000 (local.get $o))) (local.set $y (v128.load offset=0x214010 (local.get $o))) (local.set $z (v128.load offset=0x214020 (local.get $o))) (local.set $w (v128.load offset=0x214030 (local.get $o)))
    (local.set $u (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $x) (local.get $y))) (local.set $v (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $z) (local.get $w)))
    (local.set $x (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $x) (local.get $y))) (local.set $z (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $z) (local.get $w)))
    (local.set $x (v128.and (v128.const i32x4 0x7fffff 0x7fffff 0x7fffff 0x7fffff) (f32x4.add (v128.const f32x4 0x1p21 0x1p21 0x1p21 0x1p21) (f32x4.add (f32x4.add
        (f32x4.trunc (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $u) (local.get $v)))
        (f32x4.mul (local.get $wx) (f32x4.trunc (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $u) (local.get $v)))))
        (f32x4.mul (local.get $wy) (f32x4.trunc (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $z))))))))
    (local.set $j (i32.and (i32.load offset=0x5d4500 (local.get $i)) (i32.const 0x03030303)))
    (if (i32.or (i32.and (i32.and (local.get $j) (i32.shr_u (local.get $j) (i32.const 1))) (i32.const 0x01010101)) (i32.gt_s (local.get $i) (i32.sub (local.get $n) (i32.const 4)))) (then
        ;; steam lays nothing, and there are none past the last: one by one
        (local.set $u (i32x4.lt_s (v128.const i32x4 0 1 2 3) (i32x4.splat (i32.sub (local.get $n) (local.get $i))))) (local.set $lo (i32x4.min_u (local.get $lo) (v128.or (local.get $x) (v128.not (local.get $u)))))
        (local.set $x (v128.and (local.get $x) (local.get $u))) (local.set $hi (i32x4.max_u (local.get $hi) (local.get $x))) (v128.store offset=0x5743c0 (local.get $h) (local.get $x))
        (v128.store (i32.const 0x1d000) (local.get $t)) (local.set $j (i32.const 0))
        (loop $one
          (if (i32.and (i32.lt_s (i32.add (local.get $i) (local.get $j)) (local.get $n)) (i32.ne (i32.and (i32.load8_u offset=0x5d4500 (i32.add (local.get $i) (local.get $j))) (i32.const 3)) (i32.const 3))) (then
            (local.set $a (i32.load offset=0x5743c0 (i32.add (local.get $h) (i32.shl (local.get $j) (i32.const 2)))))
            (i32.store offset=0x3759500 (local.get $a) (i32.add (i32.load offset=0x3759500 (local.get $a)) (i32.const 1)))
            (f32.store offset=0x35d9280 (local.get $a) (f32.add (f32.load offset=0x35d9280 (local.get $a)) (f32.load offset=0x1d000 (i32.shl (local.get $j) (i32.const 2)))))))
          (br_if $one (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 4)))))
      (else
        (v128.store offset=0x5743c0 (local.get $h) (local.get $x)) (local.set $lo (i32x4.min_u (local.get $lo) (local.get $x))) (local.set $hi (i32x4.max_u (local.get $hi) (local.get $x)))
        (local.set $a (i32x4.extract_lane 0 (local.get $x))) (local.set $b (i32x4.extract_lane 1 (local.get $x))) (local.set $c (i32x4.extract_lane 2 (local.get $x))) (local.set $d (i32x4.extract_lane 3 (local.get $x)))
        (i32.store offset=0x3759500 (local.get $a) (i32.add (i32.load offset=0x3759500 (local.get $a)) (i32.const 1))) (f32.store offset=0x35d9280 (local.get $a) (f32.add (f32.load offset=0x35d9280 (local.get $a)) (f32x4.extract_lane 0 (local.get $t))))
        (i32.store offset=0x3759500 (local.get $b) (i32.add (i32.load offset=0x3759500 (local.get $b)) (i32.const 1))) (f32.store offset=0x35d9280 (local.get $b) (f32.add (f32.load offset=0x35d9280 (local.get $b)) (f32x4.extract_lane 1 (local.get $t))))
        (i32.store offset=0x3759500 (local.get $c) (i32.add (i32.load offset=0x3759500 (local.get $c)) (i32.const 1))) (f32.store offset=0x35d9280 (local.get $c) (f32.add (f32.load offset=0x35d9280 (local.get $c)) (f32x4.extract_lane 2 (local.get $t))))
        (i32.store offset=0x3759500 (local.get $d) (i32.add (i32.load offset=0x3759500 (local.get $d)) (i32.const 1))) (f32.store offset=0x35d9280 (local.get $d) (f32.add (f32.load offset=0x35d9280 (local.get $d)) (f32x4.extract_lane 3 (local.get $t))))))
    (br_if $four (i32.lt_s (local.tee $i (i32.add (local.get $i) (i32.const 4))) (local.get $n))))
  ;; the first row that a parcel lies in, and the last
  (local.set $lo (i32x4.min_u (local.get $lo) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $lo) (local.get $lo)))) (local.set $hi (i32x4.max_u (local.get $hi) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $hi) (local.get $hi))))
  (i32.store (i32.const 0x1d3e0) (i32.div_u (select (i32x4.extract_lane 0 (local.get $lo)) (i32x4.extract_lane 1 (local.get $lo)) (i32.lt_u (i32x4.extract_lane 0 (local.get $lo)) (i32x4.extract_lane 1 (local.get $lo)))) (local.get $nx)))
  (i32.store (i32.const 0x1d3e4) (i32.div_u (select (i32x4.extract_lane 0 (local.get $hi)) (i32x4.extract_lane 1 (local.get $hi)) (i32.gt_u (i32x4.extract_lane 0 (local.get $hi)) (i32x4.extract_lane 1 (local.get $hi)))) (local.get $nx))))

;; the stretch of every row that holds heat, and the mean temperature of its cells
(func $warm_rows
  (local $r i32) (local $o i32) (local $p i32) (local $e i32) (local $end i32) (local $last i32) (local $nx i32) (local $n v128)
  (local.set $nx (i32.shl (i32.load (i32.const 0x450)) (i32.const 2))) (local.set $end (i32.mul (i32.load (i32.const 0x454)) (i32.load (i32.const 0x458))))
  (loop $none (v128.store offset=0x3c000 (local.get $r) (v128.const i32x4 -1 -1 -1 -1)) (v128.store offset=0x40000 (local.get $r) (v128.const i64x2 0 0)) (br_if $none (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 16))) (local.get $end))))
  (local.set $r (i32.load (i32.const 0x1d3e0))) (local.set $end (i32.load (i32.const 0x1d3e4))) (local.set $o (i32.mul (local.get $r) (local.get $nx)))
  (loop $rows
    (local.set $p (local.get $o)) (local.set $e (i32.add (local.get $o) (local.get $nx)))
    (block $done
      ;; from the left: sixteen empty cells at once, then four
      (block $near (loop $far
        (br_if $near (i32.gt_u (i32.add (local.get $p) (i32.const 64)) (local.get $e)))
        (br_if $near (v128.any_true (v128.or (v128.or (v128.load offset=0x3759500 (local.get $p)) (v128.load offset=0x3759510 (local.get $p))) (v128.or (v128.load offset=0x3759520 (local.get $p)) (v128.load offset=0x3759530 (local.get $p))))))
        (local.set $p (i32.add (local.get $p) (i32.const 64))) (br $far)))
      (block $found (loop $left
        (br_if $done (i32.ge_u (local.get $p) (local.get $e)))
        (br_if $found (v128.any_true (v128.load offset=0x3759500 (local.get $p)))) (local.set $p (i32.add (local.get $p) (i32.const 16))) (br $left)))
      (i32.store8 offset=0x3c000 (local.get $r) (i32.shr_u (i32.sub (local.get $p) (local.get $o)) (i32.const 2)))
      (loop $four
        (local.set $n (v128.load offset=0x3759500 (local.get $p)))
        (if (v128.any_true (local.get $n)) (then
          (local.set $last (local.get $p))
          (v128.store offset=0x35d9280 (local.get $p) (v128.and (f32x4.div (v128.load offset=0x35d9280 (local.get $p)) (f32x4.convert_i32x4_s (local.get $n))) (i32x4.ne (local.get $n) (v128.const i64x2 0 0))))))
        (br_if $four (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 16))) (local.get $e))))
      (i32.store8 offset=0x40000 (local.get $r) (i32.add (i32.shr_u (i32.sub (local.get $last) (local.get $o)) (i32.const 2)) (i32.const 4))))
    (local.set $o (local.get $e)) (br_if $rows (i32.le_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $end)))))

;; the shares of four cells at $p whose heat is too much for 32 bits
(func $warm_share (param $p i32) (local $e i32) (local $n i64) (local $h i64) (local $q i64)
  (local.set $e (i32.add (local.get $p) (i32.const 16)))
  (loop $one
    (local.set $n (i64.load32_s offset=0x3759500 (local.get $p)))
    (if (i64.gt_s (local.get $n) (i64.const 0)) (then
      (local.set $h (i64.load offset=0x1355b80 (i32.shl (local.get $p) (i32.const 1)))) (local.set $q (i64.div_s (local.get $h) (local.get $n)))
      (local.set $q (select (i64.const -250000000) (local.get $q) (i64.lt_s (local.get $q) (i64.const -250000000)))) (local.set $q (select (i64.const 250000000) (local.get $q) (i64.gt_s (local.get $q) (i64.const 250000000))))
      (i32.store offset=0x36993c0 (local.get $p) (i32.wrap_i64 (local.get $q))) (i64.store offset=0x1355b80 (i32.shl (local.get $p) (i32.const 1)) (i64.sub (local.get $h) (i64.mul (local.get $q) (local.get $n))))))
    (br_if $one (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 4))) (local.get $e)))))

;; heat between a cell and the ones beside it, behind it and over it, and to the air at its open sides; then each cell's heat is
;; shared among its parcels. All that a cell gets from the cells before it is there when its turn comes, so both go in one sweep
(func $warm_cells (param $hdt f32)
  (local $r i32) (local $end i32) (local $o i32) (local $p i32) (local $e i32) (local $h i32) (local $u i32) (local $f i32) (local $c i32) (local $w i32) (local $nx i32) (local $sz i32)
  (local $uc v128) (local $ua v128) (local $ta v128) (local $n v128) (local $t v128) (local $holds v128) (local $qx v128) (local $qy v128) (local $qz v128) (local $qa v128) (local $was v128) (local $sx v128) (local $air v128)
  (local $zl v128) (local $zr v128) (local $zd v128) (local $zu v128) (local $zb v128) (local $zf v128) (local $h0 v128) (local $h1 v128) (local $s v128) (local $new i32)
  (local.set $nx (i32.shl (i32.load (i32.const 0x450)) (i32.const 2))) (local.set $sz (i32.shl (i32.load (i32.const 0x45c)) (i32.const 2)))
  (local.set $r (i32.load (i32.const 0x1d3e0))) (local.set $end (i32.load (i32.const 0x1d3e4))) (local.set $o (i32.mul (local.get $r) (local.get $nx)))
  (local.set $uc (f32x4.splat (f32.mul (f32.load (i32.const 0x4f4)) (local.get $hdt)))) (local.set $ua (f32x4.splat (f32.mul (f32.load (i32.const 0x4fc)) (local.get $hdt)))) (local.set $ta (v128.load32_splat (i32.const 0x500)))
  (loop $rows
    (if (local.tee $h (i32.load8_u offset=0x40000 (local.get $r))) (then
      (local.set $p (i32.add (local.get $o) (i32.shl (i32.load8_u offset=0x3c000 (local.get $r)) (i32.const 2)))) (local.set $e (i32.add (local.get $o) (i32.shl (local.get $h) (i32.const 2)))) (local.set $was (v128.const i64x2 0 0))
      (loop $four
        (local.set $n (v128.load offset=0x3759500 (local.get $p))) (local.set $qx (v128.const i64x2 0 0))
        (if (v128.any_true (local.get $n)) (then
          (local.set $t (v128.load offset=0x35d9280 (local.get $p))) (local.set $u (i32.add (local.get $p) (local.get $nx))) (local.set $f (i32.add (local.get $p) (local.get $sz)))
          (local.set $qy (v128.const i64x2 0 0)) (local.set $qz (v128.const i64x2 0 0)) (local.set $qa (v128.const i64x2 0 0))
          (local.set $zl (v128.load offset=0x37594fc (local.get $p))) (local.set $zr (v128.load offset=0x3759504 (local.get $p))) (local.set $zd (v128.load offset=0x3759500 (i32.sub (local.get $p) (local.get $nx))))
          (local.set $zu (v128.load offset=0x3759500 (local.get $u))) (local.set $zb (v128.load offset=0x3759500 (i32.sub (local.get $p) (local.get $sz)))) (local.set $zf (v128.load offset=0x3759500 (local.get $f)))
          (if (i32x4.all_true (i32x4.min_u (i32x4.min_u (i32x4.min_u (local.get $n) (local.get $zl)) (i32x4.min_u (local.get $zr) (local.get $zd))) (i32x4.min_u (i32x4.min_u (local.get $zu) (local.get $zb)) (local.get $zf)))) (then
              ;; four cells in the midst of others. Where all is as warm as its neighbours, nothing goes
              (local.set $zr (f32x4.mul (f32x4.sub (v128.load offset=0x35d9284 (local.get $p)) (local.get $t)) (local.get $uc)))
              (local.set $zu (f32x4.mul (f32x4.sub (v128.load offset=0x35d9280 (local.get $u)) (local.get $t)) (local.get $uc)))
              (local.set $zf (f32x4.mul (f32x4.sub (v128.load offset=0x35d9280 (local.get $f)) (local.get $t)) (local.get $uc)))
              (if (i32.eqz (i32x4.all_true (f32x4.lt (f32x4.pmax (f32x4.pmax (f32x4.abs (local.get $zr)) (f32x4.abs (local.get $zu))) (f32x4.abs (local.get $zf))) (v128.const f32x4 1 1 1 1)))) (then
                (local.set $qx (i32x4.trunc_sat_f32x4_s (local.get $zr))) (local.set $qy (i32x4.trunc_sat_f32x4_s (local.get $zu))) (local.set $qz (i32x4.trunc_sat_f32x4_s (local.get $zf))))))
            (else
              (local.set $holds (i32x4.ne (local.get $n) (v128.const i64x2 0 0)))
              (local.set $zl (i32x4.eq (local.get $zl) (v128.const i64x2 0 0))) (local.set $zr (i32x4.eq (local.get $zr) (v128.const i64x2 0 0))) (local.set $zd (i32x4.eq (local.get $zd) (v128.const i64x2 0 0)))
              (local.set $zu (i32x4.eq (local.get $zu) (v128.const i64x2 0 0))) (local.set $zb (i32x4.eq (local.get $zb) (v128.const i64x2 0 0))) (local.set $zf (i32x4.eq (local.get $zf) (v128.const i64x2 0 0)))
              (local.set $qx (v128.andnot (v128.and (local.get $holds) (i32x4.trunc_sat_f32x4_s (f32x4.mul (f32x4.sub (v128.load offset=0x35d9284 (local.get $p)) (local.get $t)) (local.get $uc)))) (local.get $zr)))
              (local.set $qy (v128.andnot (v128.and (local.get $holds) (i32x4.trunc_sat_f32x4_s (f32x4.mul (f32x4.sub (v128.load offset=0x35d9280 (local.get $u)) (local.get $t)) (local.get $uc)))) (local.get $zu)))
              (local.set $qz (v128.andnot (v128.and (local.get $holds) (i32x4.trunc_sat_f32x4_s (f32x4.mul (f32x4.sub (v128.load offset=0x35d9280 (local.get $f)) (local.get $t)) (local.get $uc)))) (local.get $zf)))
              ;; open sides: empty, and no wall. A byte for a cell and side, less one where it is open; the six sides are added
              (local.set $c (i32.shr_u (local.get $p) (i32.const 2))) (local.set $h (i32.shr_u (local.get $nx) (i32.const 2))) (local.set $w (i32.shr_u (local.get $sz) (i32.const 2)))
              (local.set $zl (v128.andnot (i8x16.narrow_i16x8_s (i16x8.narrow_i32x4_s (local.get $zl) (local.get $zr)) (i16x8.narrow_i32x4_s (local.get $zd) (local.get $zu)))
                (i8x16.eq (v128.load32_lane offset=0xae5180 3 (i32.add (local.get $c) (local.get $h)) (v128.load32_lane offset=0xae5180 2 (i32.sub (local.get $c) (local.get $h)) (v128.load32_lane offset=0xae5181 1 (local.get $c) (v128.load32_zero offset=0xae517f (local.get $c))))) (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2))))
              (local.set $zb (v128.andnot (i8x16.narrow_i16x8_s (i16x8.narrow_i32x4_s (local.get $zb) (local.get $zf)) (v128.const i64x2 0 0))
                (i8x16.eq (v128.load32_lane offset=0xae5180 1 (i32.add (local.get $c) (local.get $w)) (v128.load32_zero offset=0xae5180 (i32.sub (local.get $c) (local.get $w)))) (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2))))
              (local.set $zl (i8x16.add (i8x16.add (local.get $zl) (local.get $zb)) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $zl) (local.get $zl))))
              (local.set $zl (i8x16.sub (v128.const i64x2 0 0) (i8x16.add (local.get $zl) (i8x16.shuffle 4 5 6 7 0 1 2 3 12 13 14 15 8 9 10 11 (local.get $zl) (local.get $zl)))))
              (local.set $qa (v128.and (local.get $holds) (i32x4.trunc_sat_f32x4_s (f32x4.mul (f32x4.mul (f32x4.sub (local.get $ta) (local.get $t)) (local.get $ua)) (f32x4.convert_i32x4_s (i32x4.extend_low_i16x8_u (i16x8.extend_low_i8x16_u (local.get $zl))))))))
              (local.set $air (i64x2.add (local.get $air) (i64x2.add (i64x2.extend_low_i32x4_s (local.get $qa)) (i64x2.extend_high_i32x4_s (local.get $qa)))))))
          ;; what goes to the four from the cell on their right, less what went to the one on their left; behind them, over them, the air
          (local.set $c (i32.shl (local.get $p) (i32.const 1))) (local.set $h0 (v128.load offset=0x1355b80 (local.get $c))) (local.set $h1 (v128.load offset=0x1355b90 (local.get $c))) (local.set $new (i32.const 0))
          (local.set $sx (i8x16.shuffle 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 (local.get $was) (local.get $qx)))
          (if (v128.any_true (v128.or (v128.or (v128.or (local.get $qx) (local.get $sx)) (v128.or (local.get $qy) (local.get $qz))) (local.get $qa))) (then
            (local.set $new (i32.const 1))
            (local.set $h0 (i64x2.add (i64x2.add (i64x2.add (local.get $h0) (i64x2.sub (i64x2.extend_low_i32x4_s (local.get $qx)) (i64x2.extend_low_i32x4_s (local.get $sx)))) (i64x2.add (i64x2.extend_low_i32x4_s (local.get $qy)) (i64x2.extend_low_i32x4_s (local.get $qz)))) (i64x2.extend_low_i32x4_s (local.get $qa))))
            (local.set $h1 (i64x2.add (i64x2.add (i64x2.add (local.get $h1) (i64x2.sub (i64x2.extend_high_i32x4_s (local.get $qx)) (i64x2.extend_high_i32x4_s (local.get $sx)))) (i64x2.add (i64x2.extend_high_i32x4_s (local.get $qy)) (i64x2.extend_high_i32x4_s (local.get $qz)))) (i64x2.extend_high_i32x4_s (local.get $qa))))
            (local.set $u (i32.shl (local.get $u) (i32.const 1))) (local.set $f (i32.shl (local.get $f) (i32.const 1)))
            (v128.store offset=0x1355b80 (local.get $u) (i64x2.sub (v128.load offset=0x1355b80 (local.get $u)) (i64x2.extend_low_i32x4_s (local.get $qy)))) (v128.store offset=0x1355b90 (local.get $u) (i64x2.sub (v128.load offset=0x1355b90 (local.get $u)) (i64x2.extend_high_i32x4_s (local.get $qy))))
            (v128.store offset=0x1355b80 (local.get $f) (i64x2.sub (v128.load offset=0x1355b80 (local.get $f)) (i64x2.extend_low_i32x4_s (local.get $qz)))) (v128.store offset=0x1355b90 (local.get $f) (i64x2.sub (v128.load offset=0x1355b90 (local.get $f)) (i64x2.extend_high_i32x4_s (local.get $qz))))))
          ;; the shares: heat over number, toward zero. The low halves will do where the high ones only hold the sign
          (local.set $s (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $h0) (local.get $h1))) (local.set $zl (i32x4.eq (local.get $n) (v128.const i64x2 0 0)))
          (if (i32x4.all_true (i32x4.eq (i32x4.shr_s (local.get $s) (i32.const 31)) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $h0) (local.get $h1)))) (then
              (if (i32x4.all_true (v128.or (local.get $zl) (v128.and (i32x4.gt_s (local.get $n) (local.get $s)) (i32x4.gt_s (i32x4.add (local.get $s) (local.get $n)) (v128.const i64x2 0 0))))) (then
                  (v128.store offset=0x36993c0 (local.get $p) (v128.and (v128.load offset=0x36993c0 (local.get $p)) (local.get $zl))))
                (else
                  (local.set $new (i32.const 1))
                  (local.set $sx (v128.andnot (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
                    (i32x4.trunc_sat_f64x2_s_zero (f64x2.div (f64x2.convert_low_i32x4_s (local.get $s)) (f64x2.convert_low_i32x4_s (local.get $n))))
                    (i32x4.trunc_sat_f64x2_s_zero (f64x2.div (f64x2.convert_low_i32x4_s (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $s) (local.get $s))) (f64x2.convert_low_i32x4_s (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $n) (local.get $n)))))) (local.get $zl)))
                  (local.set $sx (i32x4.min_s (i32x4.max_s (local.get $sx) (v128.const i32x4 -250000000 -250000000 -250000000 -250000000)) (v128.const i32x4 250000000 250000000 250000000 250000000)))
                  (v128.store offset=0x36993c0 (local.get $p) (v128.or (local.get $sx) (v128.and (v128.load offset=0x36993c0 (local.get $p)) (local.get $zl))))
                  ;; what a parcel cannot take at once waits in the cell
                  (local.set $s (i32x4.sub (local.get $s) (i32x4.mul (local.get $sx) (local.get $n)))) (local.set $h0 (i64x2.extend_low_i32x4_s (local.get $s))) (local.set $h1 (i64x2.extend_high_i32x4_s (local.get $s)))))
              (if (local.get $new) (then (v128.store offset=0x1355b80 (local.get $c) (local.get $h0)) (v128.store offset=0x1355b90 (local.get $c) (local.get $h1)))))
            (else (v128.store offset=0x1355b80 (local.get $c) (local.get $h0)) (v128.store offset=0x1355b90 (local.get $c) (local.get $h1)) (call $warm_share (local.get $p))))))
        (local.set $was (local.get $qx)) (br_if $four (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 16))) (local.get $e))))))
    (local.set $o (i32.add (local.get $o) (local.get $nx))) (br_if $rows (i32.le_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $end))))
  (i64.store (i32.const 0x590) (i64.sub (i64.load (i32.const 0x590)) (i64.add (i64x2.extract_lane 0 (local.get $air)) (i64x2.extract_lane 1 (local.get $air))))))

;; the things before the parcels come: nobody at their skin, their temperature, and what they give for a kelvin. Whether there is any
(func $warm_things (param $hdt f32) (result i32) (local $b i32) (local $m i32) (local $r i32) (local $some i32) (local $t f32) (local $w f32) (local $s f32) (local $cap f32)
  (local.set $b (i32.const 1))
  (loop $next
    (local.set $m (call $mover (local.get $b))) (local.set $r (i32.add (i32.const 0x23400) (i32.shl (local.get $b) (i32.const 6)))) (local.set $t (f32.const 0))
    (v128.store offset=288 (local.get $m) (v128.const i64x2 0 0)) (f32.store offset=252 (local.get $m) (f32.const 0)) (i32.store (local.get $r) (i32.add (i32.const 0x1d000) (i32.shl (local.get $b) (i32.const 10))))
    (if (i32.load offset=224 (local.get $m)) (then
      (local.set $some (i32.const 1)) (local.set $cap (f32.load offset=200 (local.get $m)))
      (if (f32.gt (local.get $cap) (f32.const 0)) (then
        (local.set $t (f32.demote_f64 (f64.div (f64.convert_i64_s (i64.load offset=208 (local.get $m))) (f64.promote_f32 (local.get $cap))))) (local.set $s (f32.sub (local.get $t) (f32.load (i32.const 0x4d8))))
        (local.set $w (f32.mul (f32.mul (f32.load (i32.const 0x504)) (local.get $hdt)) (f32.load (i32.const 0x508)))) (f32.store offset=8 (local.get $r) (f32.div (local.get $w) (f32.add (f32.const 1) (f32.div (local.get $w) (local.get $cap)))))
        (local.set $w (f32.mul (f32.mul (f32.load (i32.const 0x504)) (local.get $hdt)) (call $warm_boil (local.get $s)))) (f32.store offset=12 (local.get $r) (f32.div (local.get $w) (f32.add (f32.const 1) (f32.div (local.get $w) (local.get $cap)))))
        (f32.store offset=16 (local.get $r) (call $warm_film (local.get $s)))))))
    (f32.store offset=4 (local.get $r) (local.get $t))
    (br_if $next (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25))))
  (local.get $some))

;; the parcels that wait at thing $b: how far each is from its skin, four at once; then those at it, one after the other
(func $warm_skin (param $b i32)
  (local $m i32) (local $r i32) (local $p i32) (local $e i32) (local $i i32) (local $j i32) (local $k i32) (local $q i32) (local $at i32) (local $part i32) (local $parts i32) (local $hb i32) (local $u0 i32) (local $u1 i32) (local $u2 i32) (local $u3 i32)
  (local $x v128) (local $y v128) (local $z v128) (local $w v128) (local $u v128) (local $v v128) (local $lx v128) (local $ly v128) (local $lz v128) (local $g v128) (local $d v128) (local $o v128)
  (local $heat i64) (local $bank i64) (local $cap f64) (local $wi f32) (local $ww f32) (local $film f32)
  (local.set $r (i32.add (i32.const 0x23400) (i32.shl (local.get $b) (i32.const 6)))) (local.set $p (i32.add (i32.const 0x1d000) (i32.shl (local.get $b) (i32.const 10)))) (local.set $e (i32.load (local.get $r)))
  (if (i32.eq (local.get $p) (local.get $e)) (then (return))) (i32.store (local.get $r) (local.get $p)) (local.set $m (call $mover (local.get $b))) (if (i32.eqz (i32.load offset=224 (local.get $m))) (then (return)))
  ;; the last four are made full with the last one of them
  (local.set $j (local.get $e)) (local.set $i (i32.load (i32.sub (local.get $e) (i32.const 4)))) (block $full (loop $fill (br_if $full (i32.eqz (i32.and (local.get $j) (i32.const 15)))) (i32.store (local.get $j) (local.get $i)) (local.set $j (i32.add (local.get $j) (i32.const 4))) (br $fill)))
  (local.set $u0 (i32.load offset=288 (local.get $m))) (local.set $u1 (i32.load offset=292 (local.get $m))) (local.set $u2 (i32.load offset=296 (local.get $m))) (local.set $u3 (i32.load offset=300 (local.get $m)))
  (local.set $heat (i64.load offset=208 (local.get $m))) (local.set $bank (i64.load offset=216 (local.get $m))) (local.set $cap (f64.promote_f32 (f32.load offset=200 (local.get $m)))) (local.set $hb (i32.load (i32.const 0x488)))
  (local.set $wi (f32.load offset=8 (local.get $r))) (local.set $ww (f32.load offset=12 (local.get $r))) (local.set $film (f32.load offset=16 (local.get $r)))
  (loop $four
    (local.set $x (v128.load offset=0x214000 (i32.shl (i32.load (local.get $p)) (i32.const 4)))) (local.set $y (v128.load offset=0x214000 (i32.shl (i32.load offset=4 (local.get $p)) (i32.const 4))))
    (local.set $z (v128.load offset=0x214000 (i32.shl (i32.load offset=8 (local.get $p)) (i32.const 4)))) (local.set $w (v128.load offset=0x214000 (i32.shl (i32.load offset=12 (local.get $p)) (i32.const 4))))
    (local.set $u (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $x) (local.get $y))) (local.set $v (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $z) (local.get $w)))
    (local.set $z (f32x4.sub (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $x) (local.get $y)) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $z) (local.get $w))) (v128.load32_splat offset=8 (local.get $m))))
    (local.set $x (f32x4.sub (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $u) (local.get $v)) (v128.load32_splat (local.get $m)))) (local.set $y (f32x4.sub (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $u) (local.get $v)) (v128.load32_splat offset=4 (local.get $m))))
    ;; in the thing's own axes and size
    (local.set $w (v128.load32_splat offset=188 (local.get $m)))
    (local.set $lx (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (v128.load32_splat offset=64 (local.get $m)) (local.get $x)) (f32x4.mul (v128.load32_splat offset=80 (local.get $m)) (local.get $y))) (f32x4.mul (v128.load32_splat offset=96 (local.get $m)) (local.get $z))) (local.get $w)))
    (local.set $ly (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (v128.load32_splat offset=68 (local.get $m)) (local.get $x)) (f32x4.mul (v128.load32_splat offset=84 (local.get $m)) (local.get $y))) (f32x4.mul (v128.load32_splat offset=100 (local.get $m)) (local.get $z))) (local.get $w)))
    (local.set $lz (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (v128.load32_splat offset=72 (local.get $m)) (local.get $x)) (f32x4.mul (v128.load32_splat offset=88 (local.get $m)) (local.get $y))) (f32x4.mul (v128.load32_splat offset=104 (local.get $m)) (local.get $z))) (local.get $w)))
    (local.set $part (i32.add (i32.const 0xe000) (i32.mul (i32.load offset=232 (local.get $m)) (i32.const 272)))) (local.set $parts (i32.add (local.get $part) (i32.shl (i32.load (local.get $part)) (i32.const 5)))) (local.set $g (v128.const f32x4 1e9 1e9 1e9 1e9))
    (block $end (loop $each (br_if $end (i32.ge_u (local.get $part) (local.get $parts)))
      (local.set $x (f32x4.sub (local.get $lx) (v128.load32_splat offset=16 (local.get $part)))) (local.set $y (f32x4.sub (local.get $ly) (v128.load32_splat offset=20 (local.get $part)))) (local.set $z (f32x4.sub (local.get $lz) (v128.load32_splat offset=24 (local.get $part))))
      (local.set $k (i32.load offset=28 (local.get $part))) (local.set $w (v128.load32_splat offset=44 (local.get $part)))
      (if (i32.eqz (local.get $k)) (then (local.set $d (f32x4.sub (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $x) (local.get $x)) (f32x4.mul (local.get $y) (local.get $y))) (f32x4.mul (local.get $z) (local.get $z)))) (local.get $w))))
        (else (if (i32.eq (local.get $k) (i32.const 1)) (then
            (local.set $x (f32x4.add (f32x4.sub (f32x4.abs (local.get $x)) (v128.load32_splat offset=32 (local.get $part))) (local.get $w))) (local.set $y (f32x4.add (f32x4.sub (f32x4.abs (local.get $y)) (v128.load32_splat offset=36 (local.get $part))) (local.get $w))) (local.set $z (f32x4.add (f32x4.sub (f32x4.abs (local.get $z)) (v128.load32_splat offset=40 (local.get $part))) (local.get $w)))
            (local.set $o (f32x4.pmin (f32x4.pmax (f32x4.pmax (local.get $x) (local.get $y)) (local.get $z)) (v128.const f32x4 0 0 0 0)))
            (local.set $x (f32x4.pmax (local.get $x) (v128.const f32x4 0 0 0 0))) (local.set $y (f32x4.pmax (local.get $y) (v128.const f32x4 0 0 0 0))) (local.set $z (f32x4.pmax (local.get $z) (v128.const f32x4 0 0 0 0)))
            (local.set $d (f32x4.sub (f32x4.add (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $x) (local.get $x)) (f32x4.mul (local.get $y) (local.get $y))) (f32x4.mul (local.get $z) (local.get $z)))) (local.get $o)) (local.get $w))))
          (else (local.set $d (f32x4.add (f32x4.add (f32x4.mul (local.get $x) (v128.load32_splat offset=32 (local.get $part))) (f32x4.mul (local.get $y) (v128.load32_splat offset=36 (local.get $part)))) (f32x4.mul (local.get $z) (v128.load32_splat offset=40 (local.get $part)))))))))
      (local.set $g (f32x4.pmin (local.get $g) (local.get $d))) (local.set $part (i32.add (local.get $part) (i32.const 32))) (br $each)))
    (local.set $at (i32.xor (i32x4.bitmask (f32x4.gt (f32x4.mul (local.get $g) (v128.load32_splat offset=172 (local.get $m))) (v128.const f32x4 0.8 0.8 0.8 0.8))) (i32.const 15)))
    (if (i32.lt_u (i32.sub (local.get $e) (local.get $p)) (i32.const 16)) (then (local.set $at (i32.and (local.get $at) (i32.sub (i32.shl (i32.const 1) (i32.shr_u (i32.sub (local.get $e) (local.get $p)) (i32.const 2))) (i32.const 1))))))
    (block $none (br_if $none (i32.eqz (local.get $at))) (loop $one
      (local.set $i (i32.load (i32.add (local.get $p) (i32.shl (i32.ctz (local.get $at)) (i32.const 2))))) (local.set $k (i32.eq (i32.and (i32.load8_u offset=0x5d4500 (local.get $i)) (i32.const 3)) (i32.const 2)))
      ;; ice at the skin votes for the piece it belongs to; water is counted
      (if (local.get $k) (then
          (local.set $u0 (i32.add (local.get $u0) (i32.const 1)))
          (if (local.tee $j (i32.load8_u offset=0x5ec640 (local.get $i))) (then
            (if (i32.eqz (local.get $u3)) (then (local.set $u2 (local.get $j)) (local.set $u3 (i32.const 1)))
              (else (local.set $u3 (i32.add (local.get $u3) (select (i32.const 1) (i32.const -1) (i32.eq (local.get $u2) (local.get $j))))))))))
        (else (local.set $u1 (i32.add (local.get $u1) (i32.const 1)))))
      ;; it trades at its temperature of this moment, so that a light one cannot overshoot
      (if (f64.gt (local.get $cap) (f64.const 0)) (then
        (local.set $q (i32.trunc_sat_f32_s (f32.mul (f32.sub (f32.demote_f64 (f64.div (f64.convert_i64_s (local.get $heat)) (local.get $cap))) (f32.load offset=0x5743c0 (i32.shl (local.get $i) (i32.const 2)))) (select (local.get $wi) (local.get $ww) (local.get $k)))))
        (local.set $j (if (result i32) (local.get $k) (then (i32.const 0)) (else (i32.trunc_sat_f32_s (f32.mul (f32.convert_i32_s (local.get $q)) (local.get $film))))))
        (local.set $heat (i64.sub (local.get $heat) (i64.extend_i32_s (local.get $q)))) (local.set $bank (i64.add (local.get $bank) (i64.extend_i32_s (local.get $j))))
        (local.set $j (i32.add (i32.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2))) (i32.sub (local.get $q) (local.get $j)))) (i32.store offset=0x514280 (i32.shl (local.get $i) (i32.const 2)) (local.get $j))
        (if (i32.gt_s (local.get $j) (local.get $hb)) (then (i32.store (i32.const 0x1d3f0) (i32.const 1))))))
      (br_if $one (local.tee $at (i32.and (local.get $at) (i32.sub (local.get $at) (i32.const 1)))))))
    (br_if $four (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 16))) (local.get $e))))
  (i32.store offset=288 (local.get $m) (local.get $u0)) (i32.store offset=292 (local.get $m) (local.get $u1)) (i32.store offset=296 (local.get $m) (local.get $u2)) (i32.store offset=300 (local.get $m) (local.get $u3))
  (i64.store offset=208 (local.get $m) (local.get $heat)) (i64.store offset=216 (local.get $m) (local.get $bank)))

;; the parcels take their cell's share and trade with its mean; steam gives to the water or the air it is in; and those near a
;; thing wait for it. $hot is one if any but steam ends with more than water can hold
(func $warm_parcels (param $hdt f32) (param $some i32)
  (local $n i32) (local $i i32) (local $o i32) (local $j i32) (local $k i32) (local $a i32) (local $b i32) (local $c i32) (local $d i32) (local $q i32) (local $r i32) (local $hbs i32) (local $usa i32) (local $hot i32) (local $usw f32) (local $air i64)
  (local $h v128) (local $t v128) (local $g v128) (local $x v128) (local $mix v128) (local $over v128) (local $tm v128) (local $lm v128) (local $hb v128) (local $hv v128) (local $ici v128) (local $icw v128) (local $ics v128)
  (local.set $n (i32.load (i32.const 0x400))) (i32.store (i32.const 0x1d3f0) (i32.const 0)) (i32.store (i32.const 0x428) (i32.const 0)) (if (i32.eqz (local.get $n)) (then (return)))
  (local.set $tm (v128.load32_splat (i32.const 0x4d4))) (local.set $lm (v128.load32_splat (i32.const 0x480))) (local.set $hbs (i32.load (i32.const 0x488))) (local.set $hb (i32x4.splat (local.get $hbs))) (local.set $hv (i32x4.add (local.get $hb) (v128.load32_splat (i32.const 0x484))))
  (local.set $ici (v128.load32_splat (i32.const 0x474))) (local.set $icw (v128.load32_splat (i32.const 0x478))) (local.set $ics (v128.load32_splat (i32.const 0x47c)))
  (local.set $mix (f32x4.splat (f32.mul (f32.load (i32.const 0x4f8)) (local.get $hdt)))) (local.set $usw (f32.mul (f32.load (i32.const 0x52c)) (local.get $hdt))) (local.set $usa (i32.trunc_sat_f32_s (f32.mul (f32.load (i32.const 0x530)) (local.get $hdt))))
  (loop $four
    (local.set $o (i32.shl (local.get $i) (i32.const 2)))
    (local.set $a (i32.load offset=0x5743c0 (local.get $o))) (local.set $b (i32.load offset=0x5743c4 (local.get $o))) (local.set $c (i32.load offset=0x5743c8 (local.get $o))) (local.set $d (i32.load offset=0x5743cc (local.get $o)))
    (local.set $h (v128.load offset=0x514280 (local.get $o)))
    (local.set $t (f32x4.add (f32x4.add (f32x4.add (local.get $tm)
        (f32x4.mul (f32x4.convert_i32x4_s (i32x4.min_s (i32x4.add (local.get $h) (local.get $lm)) (v128.const i64x2 0 0))) (local.get $ici)))
        (f32x4.mul (f32x4.convert_i32x4_s (i32x4.min_s (i32x4.max_s (local.get $h) (v128.const i64x2 0 0)) (local.get $hb))) (local.get $icw)))
        (f32x4.mul (f32x4.convert_i32x4_s (i32x4.max_s (i32x4.sub (local.get $h) (local.get $hv)) (v128.const i64x2 0 0))) (local.get $ics))))
    (local.set $x (i32x4.trunc_sat_f32x4_s (f32x4.mul (f32x4.sub (v128.load32_lane offset=0x35d9280 3 (local.get $d) (v128.load32_lane offset=0x35d9280 2 (local.get $c) (v128.load32_lane offset=0x35d9280 1 (local.get $b) (v128.load32_zero offset=0x35d9280 (local.get $a))))) (local.get $t)) (local.get $mix))))
    (local.set $g (i32x4.add (local.get $h) (i32x4.add (v128.load32_lane offset=0x36993c0 3 (local.get $d) (v128.load32_lane offset=0x36993c0 2 (local.get $c) (v128.load32_lane offset=0x36993c0 1 (local.get $b) (v128.load32_zero offset=0x36993c0 (local.get $a))))) (local.get $x))))
    (local.set $k (i32.and (i32.load offset=0x5d4500 (local.get $i)) (i32.const 0x03030303))) (local.set $k (i32.or (i32.and (i32.and (local.get $k) (i32.shr_u (local.get $k) (i32.const 1))) (i32.const 0x01010101)) (i32.gt_s (local.get $i) (i32.sub (local.get $n) (i32.const 4)))))
    (if (local.get $some) (then (local.set $k (i32.or (local.get $k) (i32.or (i32.or (i32.load16_u offset=0xb75540 (i32.shr_u (local.get $a) (i32.const 1))) (i32.load16_u offset=0xb75540 (i32.shr_u (local.get $b) (i32.const 1)))) (i32.or (i32.load16_u offset=0xb75540 (i32.shr_u (local.get $c) (i32.const 1))) (i32.load16_u offset=0xb75540 (i32.shr_u (local.get $d) (i32.const 1)))))))))
    (if (local.get $k) (then
        ;; steam among them, or a thing near, or the last of all: one by one
        (v128.store (i32.const 0x1d000) (v128.load offset=0x5743c0 (local.get $o))) (v128.store (i32.const 0x1d010) (local.get $x)) (v128.store (i32.const 0x1d020) (local.get $g)) (v128.store offset=0x5743c0 (local.get $o) (local.get $t)) (local.set $j (i32.const 0))
        (loop $one
          (local.set $a (i32.load offset=0x1d000 (local.get $j)))
          (if (i32.eq (i32.and (i32.load8_u offset=0x5d4500 (local.get $i)) (i32.const 3)) (i32.const 3)) (then
              (if (i32.gt_s (i32.load offset=0x3759500 (local.get $a)) (i32.const 0)) (then
                  (local.set $q (i32.trunc_sat_f32_s (f32.mul (f32.sub (f32.load offset=0x5743c0 (local.get $o)) (f32.load offset=0x35d9280 (local.get $a))) (local.get $usw)))) (local.set $q (select (local.get $q) (i32.const 0) (i32.gt_s (local.get $q) (i32.const 0))))
                  (i64.store offset=0x1355b80 (i32.shl (local.get $a) (i32.const 1)) (i64.add (i64.load offset=0x1355b80 (i32.shl (local.get $a) (i32.const 1))) (i64.extend_i32_s (local.get $q)))))
                (else (local.set $q (local.get $usa)) (local.set $air (i64.add (local.get $air) (i64.extend_i32_s (local.get $q))))))
              (i32.store offset=0x514280 (local.get $o) (i32.sub (i32.load offset=0x514280 (local.get $o)) (local.get $q))))
            (else
              (i64.store offset=0x1355b80 (i32.shl (local.get $a) (i32.const 1)) (i64.sub (i64.load offset=0x1355b80 (i32.shl (local.get $a) (i32.const 1))) (i64.load32_s offset=0x1d010 (local.get $j))))
              (local.set $q (i32.load offset=0x1d020 (local.get $j))) (i32.store offset=0x514280 (local.get $o) (local.get $q)) (local.set $q (i32.gt_s (local.get $q) (local.get $hbs)))
              (if (local.tee $k (i32.load16_u offset=0xb75540 (i32.shr_u (local.get $a) (i32.const 1)))) (then
                  (if (local.get $q) (then (i32.store (i32.const 0x1d3f0) (i32.const 1))))
                  (loop $two
                    (local.set $b (i32.and (local.get $k) (i32.const 255))) (local.set $r (i32.add (i32.const 0x23400) (i32.shl (local.get $b) (i32.const 6))))
                    (local.set $c (i32.load (local.get $r))) (i32.store (local.get $c) (local.get $i)) (i32.store (local.get $r) (local.tee $c (i32.add (local.get $c) (i32.const 4))))
                    (if (i32.eqz (i32.and (local.get $c) (i32.const 1023))) (then (call $warm_skin (local.get $b))))
                    (br_if $two (local.tee $k (i32.shr_u (local.get $k) (i32.const 8))))))
                (else (local.set $hot (i32.or (local.get $hot) (local.get $q)))))))
          (local.set $i (i32.add (local.get $i) (i32.const 1))) (local.set $o (i32.add (local.get $o) (i32.const 4)))
          (br_if $one (i32.and (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 4))) (i32.const 16)) (i32.lt_s (local.get $i) (local.get $n))))))
      (else
        (v128.store offset=0x5743c0 (local.get $o) (local.get $t)) (v128.store offset=0x514280 (local.get $o) (local.get $g)) (local.set $over (v128.or (local.get $over) (i32x4.gt_s (local.get $g) (local.get $hb))))
        (if (v128.any_true (local.get $x)) (then
          (v128.store (i32.const 0x1d010) (local.get $x)) (local.set $a (i32.shl (local.get $a) (i32.const 1))) (local.set $b (i32.shl (local.get $b) (i32.const 1))) (local.set $c (i32.shl (local.get $c) (i32.const 1))) (local.set $d (i32.shl (local.get $d) (i32.const 1)))
          (i64.store offset=0x1355b80 (local.get $a) (i64.sub (i64.load offset=0x1355b80 (local.get $a)) (i64.load32_s (i32.const 0x1d010)))) (i64.store offset=0x1355b80 (local.get $b) (i64.sub (i64.load offset=0x1355b80 (local.get $b)) (i64.load32_s (i32.const 0x1d014))))
          (i64.store offset=0x1355b80 (local.get $c) (i64.sub (i64.load offset=0x1355b80 (local.get $c)) (i64.load32_s (i32.const 0x1d018)))) (i64.store offset=0x1355b80 (local.get $d) (i64.sub (i64.load offset=0x1355b80 (local.get $d)) (i64.load32_s (i32.const 0x1d01c))))))
        (local.set $i (i32.add (local.get $i) (i32.const 4)))))
    (br_if $four (i32.lt_s (local.get $i) (local.get $n))))
  (i64.store (i32.const 0x590) (i64.add (i64.load (i32.const 0x590)) (local.get $air)))
  (if (local.get $some) (then (local.set $b (i32.const 1)) (loop $things (call $warm_skin (local.get $b)) (br_if $things (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25))))))
  ;; one that passed the mark at a thing may have come back at another: only then all are looked at
  (local.set $hot (i32.or (local.get $hot) (v128.any_true (local.get $over))))
  (if (i32.and (i32.eqz (local.get $hot)) (i32.load (i32.const 0x1d3f0))) (then
    (local.set $i (i32.const 0))
    (loop $look
      (if (i32.and (i32.gt_s (i32.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2))) (local.get $hbs)) (i32.ne (i32.and (i32.load8_u offset=0x5d4500 (local.get $i)) (i32.const 3)) (i32.const 3))) (then (local.set $hot (i32.const 1)))
        (else (br_if $look (i32.lt_s (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))))))
  (i32.store (i32.const 0x428) (local.get $hot)))

;; things to the air, and what a hot one glows away: from their temperature before the parcels came
(func $warm_air (param $dt f32) (local $b i32) (local $m i32) (local $t f32) (local $w f32) (local $cap f32) (local $q i64) (local $sum i64)
  (local.set $b (i32.const 1))
  (loop $next
    (local.set $m (call $mover (local.get $b))) (local.set $cap (f32.load offset=200 (local.get $m)))
    (if (i32.and (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0)) (i32.and (f32.gt (local.get $cap) (f32.const 0)) (f32.gt (f32.load offset=204 (local.get $m)) (f32.const 0)))) (then
      (local.set $t (f32.load offset=0x23404 (i32.shl (local.get $b) (i32.const 6))))
      (local.set $w (f32.mul (f32.mul (f32.add (f32.const 1) (f32.mul (f32.load (i32.const 0x544)) (f32.mul (f32.mul (local.get $t) (local.get $t)) (local.get $t)))) (f32.sub (f32.const 1) (f32.load offset=248 (local.get $m)))) (f32.mul (f32.load offset=204 (local.get $m)) (local.get $dt))))
      (local.set $q (i64.trunc_sat_f32_s (f32.mul (f32.sub (local.get $t) (f32.load (i32.const 0x500))) (f32.div (local.get $w) (f32.add (f32.const 1) (f32.div (local.get $w) (local.get $cap)))))))
      (i64.store offset=208 (local.get $m) (i64.sub (i64.load offset=208 (local.get $m)) (local.get $q))) (local.set $sum (i64.add (local.get $sum) (local.get $q)))))
    (br_if $next (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25))))
  (i64.store (i32.const 0x590) (i64.add (i64.load (i32.const 0x590)) (local.get $sum))))

;; ---- S8b: the same call for a world that holds another stuff than water, or whose law asks for the glow, the bounds or another
;; unit of heat (0x4a0 or 0x4a4 is set). One parcel and one cell at a time, in the order of holon-stuff-ref/src/heat.rs, `warm`.
;; hz (0x39a0000) is the heat for a kelvin of a cell's parcels and ho (0x3a60140) how many of its sides are open to the air.
(func $any_tools (param $hdt f32) (local $t i32) (local $k i32) (local $i i32) (local $n i32) (local $q i32) (local $h i32) (local $lo i32) (local $hi i32) (local $new i32) (local $p i32) (local $r f32) (local $r2 f32) (local $e f32) (local $d v128) (local $sum i64)
  (local.set $n (i32.load (i32.const 0x400)))
  (loop $tools
    (local.set $t (i32.add (i32.const 0x600) (i32.shl (local.get $k) (i32.const 5))))
    (if (i32.eqz (f32.le (local.tee $r (f32.load offset=12 (local.get $t))) (f32.const 0))) (then
      (local.set $r2 (f32.mul (local.get $r) (local.get $r))) (local.set $i (i32.const 0))
      (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
        (local.set $d (f32x4.sub (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4))) (v128.load (local.get $t)))) (local.set $e (call $dot3 (local.get $d) (local.get $d)))
        (if (i32.eqz (f32.gt (local.get $e) (local.get $r2))) (then
          (local.set $q (i32.trunc_sat_f32_s (f32.mul (f32.mul (f32.load offset=16 (local.get $t)) (f32.sub (f32.const 1) (f32.mul (f32.const 0.6) (f32.div (local.get $e) (local.get $r2))))) (local.get $hdt))))
          (local.set $h (i32.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2))))
          (local.set $p (i32.add (i32.shl (local.get $k) (i32.const 7)) (i32.shl (i32.shr_u (i32.load8_u offset=0x5d4500 (local.get $i)) (i32.const 2)) (i32.const 3))))
          (local.set $lo (i32.load offset=0x1c00 (local.get $p))) (local.set $hi (i32.load offset=0x1c04 (local.get $p))) (local.set $new (i32.add (local.get $h) (local.get $q)))
          (if (i32.lt_s (local.get $q) (i32.const 0))
            (then (local.set $lo (select (local.get $lo) (local.get $h) (i32.lt_s (local.get $lo) (local.get $h)))) (local.set $new (select (local.get $new) (local.get $lo) (i32.gt_s (local.get $new) (local.get $lo)))))
            (else (local.set $hi (select (local.get $hi) (local.get $h) (i32.gt_s (local.get $hi) (local.get $h)))) (local.set $new (select (local.get $new) (local.get $hi) (i32.lt_s (local.get $new) (local.get $hi))))))
          (i32.store offset=0x514280 (i32.shl (local.get $i) (i32.const 2)) (local.get $new)) (local.set $sum (i64.add (local.get $sum) (i64.extend_i32_s (i32.sub (local.get $new) (local.get $h)))))))
        (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $next)))))
    (br_if $tools (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4))))
  (i64.store (i32.const 0x598) (i64.add (i64.load (i32.const 0x598)) (local.get $sum))))
;; the cells of the last time are emptied; each parcel's temperature, and what water and solid lay in their cells
(func $any_lay (param $flare f32) (local $r i32) (local $nr i32) (local $nx i32) (local $ny i32) (local $c i32) (local $e i32) (local $i i32) (local $n i32) (local $k i32) (local $x i32) (local $t f32) (local $pos v128)
  (local.set $nx (i32.load (i32.const 0x450))) (local.set $ny (i32.load (i32.const 0x454))) (local.set $nr (i32.mul (local.get $ny) (i32.load (i32.const 0x458))))
  (loop $rows
    (if (i32.load8_u offset=0x40000 (local.get $r)) (then
      (local.set $c (i32.add (i32.mul (local.get $nx) (local.get $r)) (i32.load8_u offset=0x3c000 (local.get $r)))) (local.set $e (i32.add (i32.mul (local.get $nx) (local.get $r)) (i32.load8_u offset=0x40000 (local.get $r))))
      (block $done (loop $cells (br_if $done (i32.ge_u (local.get $c) (local.get $e)))
        (i32.store offset=0x3759500 (i32.shl (local.get $c) (i32.const 2)) (i32.const 0)) (f32.store offset=0x35d9280 (i32.shl (local.get $c) (i32.const 2)) (f32.const 0)) (f32.store offset=0x39a0000 (i32.shl (local.get $c) (i32.const 2)) (f32.const 0))
        (local.set $c (i32.add (local.get $c) (i32.const 1))) (br $cells)))))
    (i32.store8 offset=0x3c000 (local.get $r) (i32.const 255)) (i32.store8 offset=0x40000 (local.get $r) (i32.const 0))
    (br_if $rows (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $nr))))
  (local.set $n (i32.load (i32.const 0x400)))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (local.set $k (i32.load8_u offset=0x5d4500 (local.get $i)))
    (local.set $t (call $temp (i32.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2))) (i32.shr_u (local.get $k) (i32.const 2)))) (f32.store offset=0x5743c0 (i32.shl (local.get $i) (i32.const 2)) (local.get $t))
    (if (i32.ne (i32.and (local.get $k) (i32.const 3)) (i32.const 3)) (then
      (local.set $pos (i32x4.trunc_sat_f32x4_s (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4))))) (local.set $x (i32x4.extract_lane 0 (local.get $pos)))
      (local.set $r (i32.add (i32x4.extract_lane 1 (local.get $pos)) (i32.mul (local.get $ny) (i32x4.extract_lane 2 (local.get $pos))))) (local.set $c (i32.shl (i32.add (local.get $x) (i32.mul (local.get $nx) (local.get $r))) (i32.const 2)))
      (i32.store offset=0x3759500 (local.get $c) (i32.add (i32.load offset=0x3759500 (local.get $c)) (i32.const 1))) (f32.store offset=0x35d9280 (local.get $c) (f32.add (f32.load offset=0x35d9280 (local.get $c)) (local.get $t)))
      (if (f32.gt (local.get $flare) (f32.const 0)) (then
        (f32.store offset=0x39a0000 (local.get $c) (f32.add (f32.load offset=0x39a0000 (local.get $c)) (f32.load offset=72 (i32.add (call $row (i32.shr_u (local.get $k) (i32.const 2))) (i32.shl (i32.and (local.get $k) (i32.const 3)) (i32.const 2))))))))
      (local.set $x (i32.and (local.get $x) (i32.const 255))) (local.set $e (i32.and (local.get $x) (i32.const 252))) (local.set $x (i32.add (i32.or (local.get $x) (i32.const 3)) (i32.const 1)))
      (if (i32.lt_u (local.get $e) (i32.load8_u offset=0x3c000 (local.get $r))) (then (i32.store8 offset=0x3c000 (local.get $r) (local.get $e))))
      (if (i32.gt_u (local.get $x) (i32.load8_u offset=0x40000 (local.get $r))) (then (i32.store8 offset=0x40000 (local.get $r) (local.get $x))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $next))))
;; one side of cell $c, the cell $d: an empty one is open unless it is solid; with a full one the upper of the two works out their trade
(func $any_side (param $c i32) (param $d i32) (param $s i32) (param $t f32) (param $uc f32) (param $flare f32) (result i32) (local $k f32) (local $q i64)
  (if (i32.eqz (i32.load offset=0x3759500 (i32.shl (local.get $d) (i32.const 2)))) (then (return (i32.ne (i32.load8_u offset=0xae5180 (local.get $d)) (i32.const 2)))))
  (if (i32.eqz (local.get $s)) (then (return (i32.const 0)))) (local.set $k (local.get $uc))
  (if (f32.gt (local.get $flare) (f32.const 0)) (then (local.set $k (f32.div (local.get $uc) (f32.add (f32.const 1)
    (f32.div (f32.mul (f32.const 6) (local.get $uc)) (call $mn (f32.load offset=0x39a0000 (i32.shl (local.get $c) (i32.const 2))) (f32.load offset=0x39a0000 (i32.shl (local.get $d) (i32.const 2))))))))))
  (local.set $q (i64.extend_i32_s (i32.trunc_sat_f32_s (f32.mul (f32.sub (f32.load offset=0x35d9280 (i32.shl (local.get $d) (i32.const 2))) (local.get $t)) (local.get $k)))))
  (i64.store offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3)) (i64.add (i64.load offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3))) (local.get $q)))
  (i64.store offset=0x1355b80 (i32.shl (local.get $d) (i32.const 3)) (i64.sub (i64.load offset=0x1355b80 (i32.shl (local.get $d) (i32.const 3))) (local.get $q))) (i32.const 0))
;; $pass 0: a cell's mean. 1: its trades with the cells beside it and with the air. 2: what each of its parcels gets, the rest waits
(func $any_cells (param $pass i32) (param $hdt f32) (param $flare f32) (param $most i64)
  (local $r i32) (local $nr i32) (local $nx i32) (local $sz i32) (local $c i32) (local $e i32) (local $c4 i32) (local $open i32) (local $n i32) (local $t f32) (local $uc f32) (local $ua f32) (local $ta f32) (local $w f32) (local $q i64) (local $air i64) (local $n8 i64)
  (local.set $nx (i32.load (i32.const 0x450))) (local.set $sz (i32.load (i32.const 0x45c))) (local.set $nr (i32.mul (i32.load (i32.const 0x454)) (i32.load (i32.const 0x458))))
  (local.set $uc (f32.mul (f32.load (i32.const 0x4f4)) (local.get $hdt))) (local.set $ua (f32.mul (f32.load (i32.const 0x4fc)) (local.get $hdt))) (local.set $ta (f32.load (i32.const 0x500)))
  (loop $rows
    (if (i32.load8_u offset=0x40000 (local.get $r)) (then
      (local.set $c (i32.add (i32.mul (local.get $nx) (local.get $r)) (i32.load8_u offset=0x3c000 (local.get $r)))) (local.set $e (i32.add (i32.mul (local.get $nx) (local.get $r)) (i32.load8_u offset=0x40000 (local.get $r))))
      (block $done (loop $cells (br_if $done (i32.ge_u (local.get $c) (local.get $e))) (local.set $c4 (i32.shl (local.get $c) (i32.const 2)))
        (if (local.tee $n (i32.load offset=0x3759500 (local.get $c4))) (then
          (if (i32.eqz (local.get $pass)) (then (f32.store offset=0x35d9280 (local.get $c4) (f32.div (f32.load offset=0x35d9280 (local.get $c4)) (f32.convert_i32_s (local.get $n))))))
          (if (i32.eq (local.get $pass) (i32.const 1)) (then
            (local.set $t (f32.load offset=0x35d9280 (local.get $c4)))
            (local.set $open (call $any_side (local.get $c) (i32.sub (local.get $c) (i32.const 1)) (i32.const 0) (local.get $t) (local.get $uc) (local.get $flare)))
            (local.set $open (i32.add (local.get $open) (call $any_side (local.get $c) (i32.add (local.get $c) (i32.const 1)) (i32.const 1) (local.get $t) (local.get $uc) (local.get $flare))))
            (local.set $open (i32.add (local.get $open) (call $any_side (local.get $c) (i32.sub (local.get $c) (local.get $nx)) (i32.const 0) (local.get $t) (local.get $uc) (local.get $flare))))
            (local.set $open (i32.add (local.get $open) (call $any_side (local.get $c) (i32.add (local.get $c) (local.get $nx)) (i32.const 1) (local.get $t) (local.get $uc) (local.get $flare))))
            (local.set $open (i32.add (local.get $open) (call $any_side (local.get $c) (i32.sub (local.get $c) (local.get $sz)) (i32.const 0) (local.get $t) (local.get $uc) (local.get $flare))))
            (local.set $open (i32.add (local.get $open) (call $any_side (local.get $c) (i32.add (local.get $c) (local.get $sz)) (i32.const 1) (local.get $t) (local.get $uc) (local.get $flare))))
            (i32.store offset=0x3a60140 (local.get $c4) (local.get $open))
            (if (local.get $open) (then
              (if (f32.gt (local.get $flare) (f32.const 0))
                (then (local.set $w (f32.mul (f32.mul (local.get $ua) (f32.add (f32.const 1) (f32.mul (local.get $flare) (f32.mul (f32.mul (local.get $t) (local.get $t)) (local.get $t))))) (f32.convert_i32_s (local.get $open))))
                  (local.set $q (i64.extend_i32_s (i32.trunc_sat_f32_s (f32.mul (f32.sub (local.get $ta) (local.get $t)) (f32.div (local.get $w) (f32.add (f32.const 1) (f32.div (local.get $w) (f32.load offset=0x39a0000 (local.get $c4))))))))))
                (else (local.set $q (i64.extend_i32_s (i32.trunc_sat_f32_s (f32.mul (f32.mul (f32.sub (local.get $ta) (local.get $t)) (local.get $ua)) (f32.convert_i32_s (local.get $open))))))))
              (i64.store offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3)) (i64.add (i64.load offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3))) (local.get $q))) (local.set $air (i64.add (local.get $air) (local.get $q)))))))
          (if (i32.eq (local.get $pass) (i32.const 2)) (then
            (local.set $n8 (i64.extend_i32_s (local.get $n))) (local.set $q (i64.div_s (i64.load offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3))) (local.get $n8)))
            (if (i64.lt_s (local.get $q) (i64.sub (i64.const 0) (local.get $most))) (then (local.set $q (i64.sub (i64.const 0) (local.get $most))))) (if (i64.gt_s (local.get $q) (local.get $most)) (then (local.set $q (local.get $most))))
            (i32.store offset=0x36993c0 (local.get $c4) (i32.wrap_i64 (local.get $q)))
            (i64.store offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3)) (i64.sub (i64.load offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3))) (i64.mul (local.get $q) (local.get $n8))))))))
        (local.set $c (i32.add (local.get $c) (i32.const 1))) (br $cells)))))
    (br_if $rows (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $nr))))
  (i64.store (i32.const 0x590) (i64.sub (i64.load (i32.const 0x590)) (local.get $air))))
;; a thing's temperature of this moment: its heat over its capacity, in f64
(func $any_thing (param $m i32) (result f32) (f32.demote_f64 (f64.div (f64.convert_i64_s (i64.load offset=208 (local.get $m))) (f64.promote_f32 (f32.load offset=200 (local.get $m))))))
;; parcel $i at the skin of thing $b: the skin's votes, and the heat they trade. What the parcel gets of it
(func $any_skin (param $i i32) (param $b i32) (param $t f32) (param $solid i32) (param $ice i32) (param $ut f32) (result i32) (local $m i32) (local $l i32) (local $q i32) (local $k i32) (local $s f32) (local $w f32) (local $cap f32)
  (if (i32.eqz (local.get $b)) (then (return (i32.const 0)))) (local.set $m (call $mover (local.get $b))) (if (i32.eqz (i32.load offset=224 (local.get $m))) (then (return (i32.const 0))))
  (if (f32.gt (call $gap (local.get $b) (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4)))) (f32.const 0.8)) (then (return (i32.const 0))))
  (if (local.get $solid)
    (then (i32.store offset=288 (local.get $m) (i32.add (i32.load offset=288 (local.get $m)) (i32.const 1)))
      (if (local.tee $l (i32.load8_u offset=0x5ec640 (local.get $i))) (then
        (if (i32.eqz (i32.load offset=300 (local.get $m))) (then (i32.store offset=296 (local.get $m) (local.get $l)) (i32.store offset=300 (local.get $m) (i32.const 1)))
          (else (i32.store offset=300 (local.get $m) (i32.add (i32.load offset=300 (local.get $m)) (select (i32.const 1) (i32.const -1) (i32.eq (i32.load offset=296 (local.get $m)) (local.get $l))))))))))
    (else (i32.store offset=292 (local.get $m) (i32.add (i32.load offset=292 (local.get $m)) (i32.const 1)))))
  (local.set $cap (f32.load offset=200 (local.get $m))) (if (f32.le (local.get $cap) (f32.const 0)) (then (return (i32.const 0))))
  (local.set $s (f32.sub (f32.load offset=0x23404 (i32.shl (local.get $b) (i32.const 6))) (f32.load (i32.const 0x4d8))))
  (local.set $w (f32.mul (local.get $ut) (if (result f32) (local.get $ice) (then (f32.load (i32.const 0x508))) (else (call $warm_boil (local.get $s))))))
  (local.set $q (i32.trunc_sat_f32_s (f32.mul (f32.sub (call $any_thing (local.get $m)) (local.get $t)) (f32.div (local.get $w) (f32.add (f32.const 1) (f32.div (local.get $w) (local.get $cap)))))))
  (if (i32.eqz (i32.or (local.get $ice) (f32.le (local.get $s) (f32.const 60)))) (then (local.set $k (i32.trunc_sat_f32_s (f32.mul (f32.convert_i32_s (local.get $q)) (call $warm_film (local.get $s)))))))
  (i64.store offset=208 (local.get $m) (i64.sub (i64.load offset=208 (local.get $m)) (i64.extend_i32_s (local.get $q)))) (i64.store offset=216 (local.get $m) (i64.add (i64.load offset=216 (local.get $m)) (i64.extend_i32_s (local.get $k))))
  (i32.sub (local.get $q) (local.get $k)))
;; each parcel: steam gives to what it is in, the others take their cell's share and mean, trade at a thing's skin, and stay in their bounds
(func $any_parcels (param $hdt f32) (param $ceil i32)
  (local $i i32) (local $n i32) (local $b i32) (local $m i32) (local $c i32) (local $c4 i32) (local $k i32) (local $q i32) (local $h i32) (local $d i32) (local $hot i32) (local $usa i32) (local $t f32) (local $mix f32) (local $ut f32) (local $usw f32) (local $air i64)
  (local.set $mix (f32.mul (f32.load (i32.const 0x4f8)) (local.get $hdt))) (local.set $ut (f32.mul (f32.load (i32.const 0x504)) (local.get $hdt))) (local.set $usw (f32.mul (f32.load (i32.const 0x52c)) (local.get $hdt)))
  (local.set $usa (i32.trunc_sat_f32_s (f32.mul (f32.load (i32.const 0x530)) (local.get $hdt)))) (local.set $b (i32.const 1))
  (loop $things (local.set $m (call $mover (local.get $b)))
    (v128.store offset=288 (local.get $m) (v128.const i64x2 0 0)) (f32.store offset=252 (local.get $m) (f32.const 0)) (f32.store offset=0x23404 (i32.shl (local.get $b) (i32.const 6)) (f32.const 0))
    (if (i32.and (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0)) (f32.gt (f32.load offset=200 (local.get $m)) (f32.const 0))) (then (f32.store offset=0x23404 (i32.shl (local.get $b) (i32.const 6)) (call $any_thing (local.get $m)))))
    (br_if $things (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25))))
  (local.set $n (i32.load (i32.const 0x400)))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (block $parcel
      (local.set $c (call $cell (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4))))) (local.set $c4 (i32.shl (local.get $c) (i32.const 2)))
      (local.set $t (f32.load offset=0x5743c0 (i32.shl (local.get $i) (i32.const 2)))) (local.set $k (i32.load8_u offset=0x5d4500 (local.get $i))) (local.set $h (i32.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2))))
      (if (i32.eq (i32.and (local.get $k) (i32.const 3)) (i32.const 3)) (then
        (if (i32.gt_s (i32.load offset=0x3759500 (local.get $c4)) (i32.const 0))
          (then (local.set $q (i32.trunc_sat_f32_s (f32.mul (f32.sub (local.get $t) (f32.load offset=0x35d9280 (local.get $c4))) (local.get $usw)))) (local.set $q (select (local.get $q) (i32.const 0) (i32.gt_s (local.get $q) (i32.const 0))))
            (i64.store offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3)) (i64.add (i64.load offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3))) (i64.extend_i32_s (local.get $q)))))
          (else (local.set $q (local.get $usa)) (local.set $air (i64.add (local.get $air) (i64.extend_i32_s (local.get $q))))))
        (i32.store offset=0x514280 (i32.shl (local.get $i) (i32.const 2)) (i32.sub (local.get $h) (local.get $q))) (br $parcel)))
      (local.set $q (i32.trunc_sat_f32_s (f32.mul (f32.sub (f32.load offset=0x35d9280 (local.get $c4)) (local.get $t)) (local.get $mix))))
      (i64.store offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3)) (i64.sub (i64.load offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3))) (i64.extend_i32_s (local.get $q))))
      (local.set $h (i32.add (local.get $h) (i32.add (i32.load offset=0x36993c0 (local.get $c4)) (local.get $q))))
      (local.set $h (i32.add (local.get $h) (call $any_skin (local.get $i) (i32.load8_u offset=0xb75540 (i32.shl (local.get $c) (i32.const 1))) (local.get $t) (i32.eq (i32.and (local.get $k) (i32.const 3)) (i32.const 2)) (i32.ne (local.get $k) (i32.const 1)) (local.get $ut))))
      (local.set $h (i32.add (local.get $h) (call $any_skin (local.get $i) (i32.load8_u offset=0xb75541 (i32.shl (local.get $c) (i32.const 1))) (local.get $t) (i32.eq (i32.and (local.get $k) (i32.const 3)) (i32.const 2)) (i32.ne (local.get $k) (i32.const 1)) (local.get $ut))))
      (local.set $d (call $row (i32.shr_u (local.get $k) (i32.const 2))))
      (if (local.get $ceil) (then
        (if (i32.gt_s (local.get $h) (i32.load offset=64 (local.get $d))) (then (local.set $air (i64.add (local.get $air) (i64.extend_i32_s (i32.sub (local.get $h) (i32.load offset=64 (local.get $d)))))) (local.set $h (i32.load offset=64 (local.get $d))))
          (else (if (i32.lt_s (local.get $h) (i32.load offset=68 (local.get $d))) (then (local.set $air (i64.sub (local.get $air) (i64.extend_i32_s (i32.sub (i32.load offset=68 (local.get $d)) (local.get $h))))) (local.set $h (i32.load offset=68 (local.get $d)))))))))
      (i32.store offset=0x514280 (i32.shl (local.get $i) (i32.const 2)) (local.get $h)) (if (i32.gt_s (local.get $h) (i32.load offset=32 (local.get $d))) (then (local.set $hot (i32.const 1)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $next)))
  (i32.store (i32.const 0x428) (local.get $hot)) (i64.store (i32.const 0x590) (i64.add (i64.load (i32.const 0x590)) (local.get $air))))
(func $warm_any (param $dt f32) (local $hu f32) (local $hdt f32) (local $flare f32) (local $most i64)
  (local.set $hu (f32.load (i32.const 0x548))) (local.set $hdt (f32.mul (local.get $dt) (local.get $hu))) (local.set $flare (f32.load (i32.const 0x550))) (local.set $most (i64.trunc_sat_f32_s (f32.mul (f32.const 976562.5) (local.get $hu))))
  (call $any_tools (local.get $hdt)) (call $any_lay (local.get $flare)) (call $any_cells (i32.const 0) (local.get $hdt) (local.get $flare) (local.get $most)) (call $any_cells (i32.const 1) (local.get $hdt) (local.get $flare) (local.get $most))
  (call $any_cells (i32.const 2) (local.get $hdt) (local.get $flare) (local.get $most)) (call $any_parcels (local.get $hdt) (f32.gt (f32.load (i32.const 0x558)) (f32.const 0))) (call $warm_air (local.get $dt)))

;; call 14, on every second step and for two steps of $dt seconds: the tools; the cells and the air; the parcels, with
;; the things that have some at their skin; and last what the things give the air
(func $c_warm (param $dt f32) (local $hdt f32) (local $some i32)
  (if (i32.and (i32.load (i32.const 0x448)) (i32.const 1)) (then (return)))
  (local.set $dt (f32.add (local.get $dt) (local.get $dt))) (local.set $hdt (f32.mul (local.get $dt) (f32.const 256)))
  (if (i32.or (i32.load (i32.const 0x4a0)) (i32.load (i32.const 0x4a4))) (then (call $warm_any (local.get $dt)) (return)))
  (call $warm_tools (local.get $hdt)) (call $warm_lay) (call $warm_rows) (call $warm_cells (local.get $hdt))
  (local.set $some (call $warm_things (local.get $hdt))) (call $warm_parcels (local.get $hdt) (local.get $some)) (if (local.get $some) (then (call $warm_air (local.get $dt)))))
