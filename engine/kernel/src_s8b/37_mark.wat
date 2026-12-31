;; =====================================================================================================
;; 37_mark.wat -- tier S8a, call 5, which cells are water, and the pressure's table.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Each cell at work is water, solid or air, and here it is told which. Then each face between two cells is told how
;;   much of it is open and how easily the water there gives way: light water gives more than heavy water, and the
;;   nearer the surface the more. That makes the table that the next call solves for the pressure. Last, the faces
;;   that things and ice cover are sorted: those beside water stay, and each thing learns how much of its skin is wet.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): one equation for the pressure holds the water, the things and the ice
;;   together, and this call makes its table. The gate P3 holds its bits and P4 what it changed. Law l of P0 holds a
;;   tank with a slot in its wall, which reads the rule for a nook.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 5 and "A nook beside a wall"; B2 (cells and faces), B3 (law 12), B4 (a mover).
;; REFEREE. holon-splash-ref/src/flow.rs, `Splash::mark`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: ty (0 air, 1 water, 2 solid), p (0 where no water is), su, sv, sw (solid shares become open ones, 0
;;   beside a solid cell), kx, ky, kz (how easily the water at a face gives), ax, ay, az (that times the open share,
;;   between two cells of water), dg (the sum over a cell's six faces), di (one over that sum with the movers' give in
;;   it), blocks and nblocks (the fours with water), cells (how many cells of it), ji, jv and njv (the covered faces
;;   beside water), byte 248 of a thing (the wet share of its skin). Reads: rows, nrows, cc, wn, nx, sz, law 12 (ice's
;;   room), and of a mover one over its mass, one over its inertia and whether it is there.
;;   Working room, 0x1d000 to 0x1d070: each thing's wet skin, in faces, four bytes a thing, by number. The room of
;;   blocks holds two more lists for a time: from 0x64000 up the fours with a cell that its neighbours can make water;
;;   from 0x93ffc down, their numbers times four, those that hold some volume and no cell of water.
;;   Till its faces are made a cell's ty holds bits: 1 water, 2 solid, 4 air (more than half open, no water), 8 too
;;   open to be made water by its neighbours, 16 made water by them, 32 in the first cell of a four with some volume.
;;   dg holds what a cell's water weighs, di how full the cell is less a half. Both are 0 outside the stretches, where
;;   0 stands for a weight of 1 and for -0.5, an empty cell: each is kept with that number's bits turned over.
;;
;; CALLS.     none.
;; CALLED BY. 99_calls.wat: $c_mark.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (cut_cell_above, whole_face, damp_end, no_nook).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Four cells go at once, the first a multiple of four. A cell that its neighbours make water counts for the others
;;   as what it was, and as air where it is more than half open: bit 16 is not bit 1 till all are asked. Rows go up by
;;   y, then by z, so the kinds of the cells before a face are final when it asks for them. Between two cells of water
;;   a face gives 2 over the sum of their weights, beside one alone 1 over its weight times the way to the surface. dg
;;   and di are written last, for each face asks for the weight and the fullness on both sides. Both end as 0 wherever
;;   no water is, the fours of the second list included. A sum goes over the faces x, x above, y, y above, z, z above.
;;   The movers' give is added to di alone, by the list of faces. A thing's wet skin adds the share as call 4 laid it.
;;   Then a solid on either side makes the share 1, then the mark of a whole face is set, and only then comes ice's
;;   room. The records are packed in place: each is read whole before one is written at or before it. Cell 0 takes the
;;   give of a side without water and is set to 0 when the list is done. Where a side across x is open, the first and
;;   the last cell of a row have the ends of the rows beside them as neighbours, as in the referee. Lanes that divide
;;   by 0 are masked off.
;;
;; CONSTANTS. 0.1 a cell less open is solid, as is a closed side's margin; also the least divisor of a fullness. 0.5
;;   how open and how full a cell has to be to be water. With more than 1.5 times its room any cell that is not solid
;;   is water: a nook that only cut cells touch would else draw water in for good and never push it back. 0.8 a cell
;;   more open is not made water by its neighbours. 1e-4 the least volume weighed; else the weight is 1. 0.15 the
;;   least way to the surface, in cells. 1e-6 the least divisor. 0.999 the share from which a face is covered whole.
;; =====================================================================================================

;; call 5: the kind of each cell at work; then which cut cells are under water; the faces and the table's entries; the
;; sums; the covered faces beside water; the wet share of each thing; and one over each sum
(func $c_mark
  (local $q i32) (local $qe i32) (local $c i32) (local $e i32) (local $b i32) (local $y i32) (local $z i32) (local $nx i32) (local $sz i32) (local $nx4 i32) (local $sz4 i32) (local $out i32) (local $top i32) (local $sum i32)
  (local $h i32) (local $w i32) (local $x i32) (local $tx i32) (local $ty i32) (local $tz i32) (local $last i32) (local $j i32) (local $m i32) (local $end i32) (local $own i32)
  (local $t0 v128) (local $t1 v128) (local $t2 v128) (local $t3 v128) (local $v v128) (local $o v128) (local $d v128) (local $f v128) (local $g v128) (local $k v128) (local $h1 v128) (local $dc v128) (local $fc v128) (local $ho v128)
  (local $one v128) (local $zero v128) (local $less v128) (local $k1 v128) (local $k2 v128) (local $s f32) (local $s4 v128) (local $icev f32)
  (local.set $nx (i32.load (i32.const 0x450))) (local.set $sz (i32.load (i32.const 0x45c))) (local.set $nx4 (i32.shl (local.get $nx) (i32.const 2))) (local.set $sz4 (i32.shl (local.get $sz) (i32.const 2)))
  (local.set $qe (i32.add (i32.const 0x44000) (i32.shl (i32.load (i32.const 0x404)) (i32.const 3))))
  (local.set $one (v128.const f32x4 1 1 1 1)) (local.set $less (v128.const f32x4 -0.5 -0.5 -0.5 -0.5)) (local.set $k1 (v128.const i32x4 1 0x100 0x10000 0x1000000)) (local.set $k2 (v128.const i32x4 2 0x200 0x20000 0x2000000))
  (local.set $out (i32.const 0x64000)) (local.set $top (i32.const 0x93ffc))
  (block $none (br_if $none (i32.eq (local.get $qe) (i32.const 0x44000)))
    ;; the cells' kinds, their water's weight and how full they are. Fours with a cell that may be under water go on a list
    (local.set $q (i32.const 0x44000))
    (loop $row
      (local.set $c (i32.load (local.get $q))) (local.set $e (i32.load offset=4 (local.get $q)))
      (loop $four
        (local.set $b (i32.shl (local.get $c) (i32.const 4)))
        (local.set $t0 (v128.load offset=0xbd5680 (local.get $b))) (local.set $t1 (v128.load offset=0xbd5690 (local.get $b))) (local.set $t2 (v128.load offset=0xbd56a0 (local.get $b))) (local.set $t3 (v128.load offset=0xbd56b0 (local.get $b)))
        (local.set $v (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $t0) (local.get $t1))) (local.set $d (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $t2) (local.get $t3)))
        (local.set $o (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $t0) (local.get $t1)) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $t2) (local.get $t3))))
        (local.set $f (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $v) (local.get $d))) (local.set $v (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $v) (local.get $d)))
        (local.set $b (i32.shl (local.get $c) (i32.const 2)))
        (local.set $k (v128.or (v128.or (v128.and (f32x4.gt (local.get $o) (v128.const f32x4 0.5 0.5 0.5 0.5)) (v128.const i32x4 4 4 4 4)) (v128.and (f32x4.gt (local.get $o) (v128.const f32x4 0.8 0.8 0.8 0.8)) (v128.const i32x4 8 8 8 8)))
          (v128.and (f32x4.lt (local.get $o) (v128.const f32x4 0.1 0.1 0.1 0.1)) (v128.const i32x4 2 2 2 2))))
        (if (v128.any_true (local.get $v))
          (then
            (v128.store offset=0x1d16940 (local.get $b) (v128.and (v128.xor (f32x4.div (local.get $f) (local.get $v)) (local.get $one)) (f32x4.gt (local.get $v) (v128.const f32x4 1e-4 1e-4 1e-4 1e-4))))
            (v128.store offset=0x1dd6a80 (local.get $b) (v128.xor (f32x4.add (f32x4.div (local.get $v) (f32x4.pmax (local.get $o) (v128.const f32x4 0.1 0.1 0.1 0.1))) (local.get $less)) (local.get $less)))
            (local.set $h1 (v128.or (v128.and (f32x4.ge (local.get $o) (v128.const f32x4 0.5 0.5 0.5 0.5)) (f32x4.ge (local.get $v) (f32x4.mul (local.get $o) (v128.const f32x4 0.5 0.5 0.5 0.5))))
              (v128.and (f32x4.ge (local.get $o) (v128.const f32x4 0.1 0.1 0.1 0.1)) (f32x4.gt (local.get $v) (f32x4.mul (local.get $o) (v128.const f32x4 1.5 1.5 1.5 1.5))))))
            (local.set $k (v128.or (v128.or (v128.andnot (local.get $k) (local.get $h1)) (v128.and (local.get $h1) (v128.const i32x4 1 1 1 1))) (v128.const i32x4 32 0 0 0))))
          (else (v128.store offset=0x1d16940 (local.get $b) (local.get $zero)) (v128.store offset=0x1dd6a80 (local.get $b) (local.get $zero))))
        (local.set $k (i16x8.narrow_i32x4_u (local.get $k) (local.get $k)))
        ;; the margin of a closed side is solid, whatever it holds; it is an eighth open at most, so 4 and 8 cannot stand in it and 1 alone has to go
        (local.set $x (i32.and (i32.load offset=0xab5040 (local.get $c)) (i32.const 0x02020202)))
        (local.set $h (i32.or (local.get $x) (i32.and (i32x4.extract_lane 0 (i8x16.narrow_i16x8_u (local.get $k) (local.get $k))) (i32.xor (i32.shr_u (local.get $x) (i32.const 1)) (i32.const -1)))))
        (i32.store offset=0xae5180 (local.get $c) (local.get $h))
        (i32.store (local.get $out) (local.get $c))
        (local.set $out (i32.add (local.get $out) (i32.shl (i32.ne (i32.and (i32.or (i32.or (local.get $h) (i32.shr_u (local.get $h) (i32.const 1))) (i32.shr_u (local.get $h) (i32.const 3))) (i32.const 0x01010101)) (i32.const 0x01010101)) (i32.const 2))))
        (br_if $four (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $e))))
      (br_if $row (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 8))) (local.get $qe))))
    ;; a cell that a solid cuts, with water beside it and no open air, is under water
    (if (i32.gt_u (local.get $out) (i32.const 0x64000)) (then
      (local.set $q (i32.const 0x64000))
      (loop $cut
        (local.set $c (i32.load (local.get $q))) (local.set $h (i32.load offset=0xae5180 (local.get $c)))
        (local.set $x (i32.or (i32.or (i32.or (i32.load offset=0xae517f (local.get $c)) (i32.load offset=0xae5181 (local.get $c))) (i32.or (i32.load offset=0xae5180 (i32.sub (local.get $c) (local.get $nx))) (i32.load offset=0xae5180 (i32.add (local.get $c) (local.get $nx)))))
          (i32.or (i32.load offset=0xae5180 (i32.sub (local.get $c) (local.get $sz))) (i32.load offset=0xae5180 (i32.add (local.get $c) (local.get $sz))))))
        (local.set $x (i32.and (i32.and (local.get $x) (i32.xor (i32.or (i32.shr_u (local.get $x) (i32.const 2)) (i32.or (i32.or (local.get $h) (i32.shr_u (local.get $h) (i32.const 1))) (i32.shr_u (local.get $h) (i32.const 3)))) (i32.const -1))) (i32.const 0x01010101)))
        (if (local.get $x) (then (i32.store offset=0xae5180 (local.get $c) (i32.or (local.get $h) (i32.shl (local.get $x) (i32.const 4))))))
        (br_if $cut (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 4))) (local.get $out))))))
    ;; the kinds as they stay, a byte a cell in $h, and in $tx $ty $tz those of the cells before; pressure stays in water alone. The fours
    ;; with water go on the list for good, those with some water but no full cell on another, from the end of the same room downward
    (local.set $q (i32.const 0x44000)) (local.set $out (i32.const 0x64000))
    (loop $row
      (local.set $c (i32.load (local.get $q))) (local.set $e (i32.load offset=4 (local.get $q))) (local.set $last (i32.load8_u offset=0xae517f (local.get $c)))
      (loop $four
        (local.set $x (i32.load offset=0xae5180 (local.get $c))) (local.set $b (i32.shl (local.get $c) (i32.const 2)))
        (local.set $h (i32.or (i32.and (local.get $x) (i32.const 0x03030303)) (i32.and (i32.shr_u (local.get $x) (i32.const 4)) (i32.const 0x01010101)))) (i32.store offset=0xae5180 (local.get $c) (local.get $h))
        (local.set $w (i32.and (local.get $h) (i32.const 0x01010101))) (local.set $ho (i32x4.splat (local.get $h)))
        (if (i32.ne (local.get $w) (i32.const 0x01010101)) (then (v128.store offset=0x1e96bc0 (local.get $b) (v128.and (v128.load offset=0x1e96bc0 (local.get $b)) (i32x4.eq (v128.and (local.get $ho) (local.get $k1)) (local.get $k1))))))
        (i32.store (local.get $out) (local.get $c)) (local.set $out (i32.add (local.get $out) (i32.shl (i32.ne (local.get $w) (i32.const 0)) (i32.const 2)))) (local.set $sum (i32.add (local.get $sum) (i32.popcnt (local.get $w))))
        (i32.store (local.get $top) (local.get $b)) (local.set $top (i32.sub (local.get $top) (i32.shl (i32.and (i32.eqz (local.get $w)) (i32.ne (i32.and (local.get $x) (i32.const 0x20202020)) (i32.const 0))) (i32.const 2))))
        (local.set $tx (i32.or (i32.shl (local.get $h) (i32.const 8)) (local.get $last))) (local.set $last (i32.shr_u (local.get $h) (i32.const 24)))
        (local.set $ty (i32.load offset=0xae5180 (i32.sub (local.get $c) (local.get $nx)))) (local.set $tz (i32.load offset=0xae5180 (i32.sub (local.get $c) (local.get $sz))))
        (block $done
          (if (i32.eqz (i32.and (i32.or (i32.or (local.get $h) (local.get $tx)) (i32.or (local.get $ty) (local.get $tz))) (i32.const 0x01010101))) (then
            ;; no water on either side of any face: only what is open, and nothing gives. Most of these gave nothing before
            (if (i32.and (i32.or (i32.or (local.get $h) (local.get $tx)) (i32.or (local.get $ty) (local.get $tz))) (i32.const 0x02020202)) (then
              (v128.store offset=0x1655e00 (local.get $b) (v128.and (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x1655e00 (local.get $b))) (local.get $zero)) (i32x4.eq (v128.and (v128.or (local.get $ho) (i32x4.splat (local.get $tx))) (local.get $k2)) (local.get $zero))))
              (v128.store offset=0x1715f40 (local.get $b) (v128.and (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x1715f40 (local.get $b))) (local.get $zero)) (i32x4.eq (v128.and (v128.or (local.get $ho) (i32x4.splat (local.get $ty))) (local.get $k2)) (local.get $zero))))
              (v128.store offset=0x17d6080 (local.get $b) (v128.and (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x17d6080 (local.get $b))) (local.get $zero)) (i32x4.eq (v128.and (v128.or (local.get $ho) (i32x4.splat (local.get $tz))) (local.get $k2)) (local.get $zero)))))
            (else (v128.store offset=0x1655e00 (local.get $b) (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x1655e00 (local.get $b))) (local.get $zero))) (v128.store offset=0x1715f40 (local.get $b) (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x1715f40 (local.get $b))) (local.get $zero)))
              (v128.store offset=0x17d6080 (local.get $b) (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x17d6080 (local.get $b))) (local.get $zero)))))
            (if (v128.any_true (v128.or (v128.or (v128.load offset=0x18961c0 (local.get $b)) (v128.load offset=0x1956300 (local.get $b))) (v128.load offset=0x1a16440 (local.get $b)))) (then
              (v128.store offset=0x18961c0 (local.get $b) (local.get $zero)) (v128.store offset=0x1956300 (local.get $b) (local.get $zero)) (v128.store offset=0x1a16440 (local.get $b) (local.get $zero))
              (v128.store offset=0x1ad6580 (local.get $b) (local.get $zero)) (v128.store offset=0x1b966c0 (local.get $b) (local.get $zero)) (v128.store offset=0x1c56800 (local.get $b) (local.get $zero))))
            (br $done)))
          (local.set $y (i32.sub (local.get $b) (local.get $nx4))) (local.set $z (i32.sub (local.get $b) (local.get $sz4))) (local.set $dc (v128.xor (v128.load offset=0x1d16940 (local.get $b)) (local.get $one)))
          (if (i32.eq (i32.and (i32.and (i32.and (local.get $h) (local.get $tx)) (i32.and (local.get $ty) (local.get $tz))) (i32.const 0x01010101)) (i32.const 0x01010101)) (then
            ;; water on both sides of all twelve: it gives by the mean of its weights
            (local.set $o (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x1655e00 (local.get $b))) (local.get $zero)))
            (local.set $k (v128.and (f32x4.div (v128.const f32x4 2 2 2 2) (f32x4.add (local.get $dc) (v128.xor (v128.load offset=0x1d1693c (local.get $b)) (local.get $one)))) (f32x4.gt (local.get $o) (local.get $zero))))
            (v128.store offset=0x1655e00 (local.get $b) (local.get $o)) (v128.store offset=0x18961c0 (local.get $b) (local.get $k)) (v128.store offset=0x1ad6580 (local.get $b) (f32x4.mul (local.get $k) (local.get $o)))
            (local.set $o (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x1715f40 (local.get $b))) (local.get $zero)))
            (local.set $k (v128.and (f32x4.div (v128.const f32x4 2 2 2 2) (f32x4.add (local.get $dc) (v128.xor (v128.load offset=0x1d16940 (local.get $y)) (local.get $one)))) (f32x4.gt (local.get $o) (local.get $zero))))
            (v128.store offset=0x1715f40 (local.get $b) (local.get $o)) (v128.store offset=0x1956300 (local.get $b) (local.get $k)) (v128.store offset=0x1b966c0 (local.get $b) (f32x4.mul (local.get $k) (local.get $o)))
            (local.set $o (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x17d6080 (local.get $b))) (local.get $zero)))
            (local.set $k (v128.and (f32x4.div (v128.const f32x4 2 2 2 2) (f32x4.add (local.get $dc) (v128.xor (v128.load offset=0x1d16940 (local.get $z)) (local.get $one)))) (f32x4.gt (local.get $o) (local.get $zero))))
            (v128.store offset=0x17d6080 (local.get $b) (local.get $o)) (v128.store offset=0x1a16440 (local.get $b) (local.get $k)) (v128.store offset=0x1c56800 (local.get $b) (f32x4.mul (local.get $k) (local.get $o)))
            (br $done)))
          ;; some with, some without. A face with water on one side alone gives by how far off the surface is; $t1 water on both sides,
          ;; $t2 on one or both and the face open
          (local.set $h1 (i32x4.eq (v128.and (local.get $ho) (local.get $k1)) (local.get $k1))) (local.set $fc (v128.xor (v128.load offset=0x1dd6a80 (local.get $b)) (local.get $less)))
          (local.set $t0 (i32x4.splat (local.get $tx))) (local.set $d (v128.xor (v128.load offset=0x1d1693c (local.get $b)) (local.get $one))) (local.set $f (v128.xor (v128.load offset=0x1dd6a7c (local.get $b)) (local.get $less)))
          (local.set $o (v128.and (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x1655e00 (local.get $b))) (local.get $zero)) (i32x4.eq (v128.and (v128.or (local.get $ho) (local.get $t0)) (local.get $k2)) (local.get $zero))))
          (local.set $t1 (i32x4.eq (v128.and (local.get $t0) (local.get $k1)) (local.get $k1))) (local.set $t2 (v128.and (v128.or (local.get $h1) (local.get $t1)) (f32x4.gt (local.get $o) (local.get $zero)))) (local.set $t1 (v128.and (local.get $h1) (local.get $t1)))
          (local.set $v (f32x4.pmax (v128.bitselect (local.get $fc) (local.get $f) (local.get $h1)) (local.get $zero))) (local.set $g (f32x4.sub (local.get $v) (f32x4.pmin (v128.bitselect (local.get $f) (local.get $fc) (local.get $h1)) (local.get $zero))))
          (local.set $g (f32x4.pmin (f32x4.pmax (v128.bitselect (f32x4.div (local.get $v) (local.get $g)) (local.get $one) (f32x4.gt (local.get $g) (v128.const f32x4 1e-6 1e-6 1e-6 1e-6))) (v128.const f32x4 0.15 0.15 0.15 0.15)) (local.get $one)))
          (local.set $k (v128.and (f32x4.div (v128.bitselect (v128.const f32x4 2 2 2 2) (local.get $one) (local.get $t1)) (v128.bitselect (f32x4.add (local.get $dc) (local.get $d)) (f32x4.mul (v128.bitselect (local.get $dc) (local.get $d) (local.get $h1)) (local.get $g)) (local.get $t1))) (local.get $t2)))
          (v128.store offset=0x1655e00 (local.get $b) (local.get $o)) (v128.store offset=0x18961c0 (local.get $b) (local.get $k)) (v128.store offset=0x1ad6580 (local.get $b) (v128.and (f32x4.mul (local.get $k) (local.get $o)) (local.get $t1)))
          (local.set $t0 (i32x4.splat (local.get $ty))) (local.set $d (v128.xor (v128.load offset=0x1d16940 (local.get $y)) (local.get $one))) (local.set $f (v128.xor (v128.load offset=0x1dd6a80 (local.get $y)) (local.get $less)))
          (local.set $o (v128.and (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x1715f40 (local.get $b))) (local.get $zero)) (i32x4.eq (v128.and (v128.or (local.get $ho) (local.get $t0)) (local.get $k2)) (local.get $zero))))
          (local.set $t1 (i32x4.eq (v128.and (local.get $t0) (local.get $k1)) (local.get $k1))) (local.set $t2 (v128.and (v128.or (local.get $h1) (local.get $t1)) (f32x4.gt (local.get $o) (local.get $zero)))) (local.set $t1 (v128.and (local.get $h1) (local.get $t1)))
          (local.set $v (f32x4.pmax (v128.bitselect (local.get $fc) (local.get $f) (local.get $h1)) (local.get $zero))) (local.set $g (f32x4.sub (local.get $v) (f32x4.pmin (v128.bitselect (local.get $f) (local.get $fc) (local.get $h1)) (local.get $zero))))
          (local.set $g (f32x4.pmin (f32x4.pmax (v128.bitselect (f32x4.div (local.get $v) (local.get $g)) (local.get $one) (f32x4.gt (local.get $g) (v128.const f32x4 1e-6 1e-6 1e-6 1e-6))) (v128.const f32x4 0.15 0.15 0.15 0.15)) (local.get $one)))
          (local.set $k (v128.and (f32x4.div (v128.bitselect (v128.const f32x4 2 2 2 2) (local.get $one) (local.get $t1)) (v128.bitselect (f32x4.add (local.get $dc) (local.get $d)) (f32x4.mul (v128.bitselect (local.get $dc) (local.get $d) (local.get $h1)) (local.get $g)) (local.get $t1))) (local.get $t2)))
          (v128.store offset=0x1715f40 (local.get $b) (local.get $o)) (v128.store offset=0x1956300 (local.get $b) (local.get $k)) (v128.store offset=0x1b966c0 (local.get $b) (v128.and (f32x4.mul (local.get $k) (local.get $o)) (local.get $t1)))
          (local.set $t0 (i32x4.splat (local.get $tz))) (local.set $d (v128.xor (v128.load offset=0x1d16940 (local.get $z)) (local.get $one))) (local.set $f (v128.xor (v128.load offset=0x1dd6a80 (local.get $z)) (local.get $less)))
          (local.set $o (v128.and (f32x4.pmax (f32x4.sub (local.get $one) (v128.load offset=0x17d6080 (local.get $b))) (local.get $zero)) (i32x4.eq (v128.and (v128.or (local.get $ho) (local.get $t0)) (local.get $k2)) (local.get $zero))))
          (local.set $t1 (i32x4.eq (v128.and (local.get $t0) (local.get $k1)) (local.get $k1))) (local.set $t2 (v128.and (v128.or (local.get $h1) (local.get $t1)) (f32x4.gt (local.get $o) (local.get $zero)))) (local.set $t1 (v128.and (local.get $h1) (local.get $t1)))
          (local.set $v (f32x4.pmax (v128.bitselect (local.get $fc) (local.get $f) (local.get $h1)) (local.get $zero))) (local.set $g (f32x4.sub (local.get $v) (f32x4.pmin (v128.bitselect (local.get $f) (local.get $fc) (local.get $h1)) (local.get $zero))))
          (local.set $g (f32x4.pmin (f32x4.pmax (v128.bitselect (f32x4.div (local.get $v) (local.get $g)) (local.get $one) (f32x4.gt (local.get $g) (v128.const f32x4 1e-6 1e-6 1e-6 1e-6))) (v128.const f32x4 0.15 0.15 0.15 0.15)) (local.get $one)))
          (local.set $k (v128.and (f32x4.div (v128.bitselect (v128.const f32x4 2 2 2 2) (local.get $one) (local.get $t1)) (v128.bitselect (f32x4.add (local.get $dc) (local.get $d)) (f32x4.mul (v128.bitselect (local.get $dc) (local.get $d) (local.get $h1)) (local.get $g)) (local.get $t1))) (local.get $t2)))
          (v128.store offset=0x17d6080 (local.get $b) (local.get $o)) (v128.store offset=0x1a16440 (local.get $b) (local.get $k)) (v128.store offset=0x1c56800 (local.get $b) (v128.and (f32x4.mul (local.get $k) (local.get $o)) (local.get $t1))))
        (br_if $four (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $e))))
      (br_if $row (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 8))) (local.get $qe))))
    ;; the sums of the table: none without water, and in water what the cell's six faces give
    (if (i32.lt_u (local.get $top) (i32.const 0x93ffc)) (then (loop $damp
      (local.set $b (i32.load offset=4 (local.get $top))) (v128.store offset=0x1d16940 (local.get $b) (local.get $zero)) (v128.store offset=0x1dd6a80 (local.get $b) (local.get $zero))
      (br_if $damp (i32.lt_u (local.tee $top (i32.add (local.get $top) (i32.const 4))) (i32.const 0x93ffc))))))
    (if (i32.gt_u (local.get $out) (i32.const 0x64000)) (then
      (local.set $q (i32.const 0x64000))
      (loop $wet
        (local.set $c (i32.load (local.get $q))) (local.set $b (i32.shl (local.get $c) (i32.const 2))) (local.set $y (i32.add (local.get $b) (local.get $nx4))) (local.set $z (i32.add (local.get $b) (local.get $sz4)))
        (local.set $g (f32x4.add (f32x4.mul (v128.load offset=0x1655e00 (local.get $b)) (v128.load offset=0x18961c0 (local.get $b))) (f32x4.mul (v128.load offset=0x1655e04 (local.get $b)) (v128.load offset=0x18961c4 (local.get $b)))))
        (local.set $g (f32x4.add (f32x4.add (local.get $g) (f32x4.mul (v128.load offset=0x1715f40 (local.get $b)) (v128.load offset=0x1956300 (local.get $b)))) (f32x4.mul (v128.load offset=0x1715f40 (local.get $y)) (v128.load offset=0x1956300 (local.get $y)))))
        (local.set $g (f32x4.add (f32x4.add (local.get $g) (f32x4.mul (v128.load offset=0x17d6080 (local.get $b)) (v128.load offset=0x1a16440 (local.get $b)))) (f32x4.mul (v128.load offset=0x17d6080 (local.get $z)) (v128.load offset=0x1a16440 (local.get $z)))))
        (local.set $g (v128.and (local.get $g) (i32x4.eq (v128.and (v128.load32_splat offset=0xae5180 (local.get $c)) (local.get $k1)) (local.get $k1))))
        (v128.store offset=0x1d16940 (local.get $b) (local.get $g)) (v128.store offset=0x1dd6a80 (local.get $b) (local.get $g))
        (br_if $wet (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 4))) (local.get $out)))))))
  (i32.store (i32.const 0x408) (i32.shr_u (i32.sub (local.get $out) (i32.const 0x64000)) (i32.const 2))) (i32.store (i32.const 0x42c) (local.get $sum))
  ;; covered faces beside water stay; against a full solid the thing takes the face whole
  (local.set $j (i32.const 0)) (loop $dry (v128.store offset=0x1d000 (local.get $j) (local.get $zero)) (br_if $dry (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (i32.const 112))))
  (local.set $icev (f32.load (i32.const 0x4f0))) (local.set $j (i32.const 0x94000)) (local.set $m (local.get $j)) (local.set $end (i32.add (local.get $j) (i32.shl (i32.load (i32.const 0x40c)) (i32.const 4))))
  (block $bare (br_if $bare (i32.eq (local.get $j) (local.get $end)))
    (loop $face
      (local.set $c (i32.load (local.get $j))) (local.set $e (i32.load offset=4 (local.get $j))) (local.set $x (i32.load8_u offset=0xae5180 (local.get $c))) (local.set $w (i32.load8_u offset=0xae5180 (local.get $e)))
      (if (i32.and (i32.or (local.get $x) (local.get $w)) (i32.const 1)) (then
        (local.set $h (i32.load offset=12 (local.get $j))) (local.set $own (i32.shr_u (local.get $h) (i32.const 8))) (local.set $b (i32.add (i32.const 0x114000) (i32.shl (i32.sub (local.get $j) (i32.const 0x94000)) (i32.const 1))))
        (local.set $t0 (v128.load (local.get $b))) (local.set $t1 (v128.load offset=16 (local.get $b))) (local.set $s (f32x4.extract_lane 3 (local.get $t0)))
        (if (local.get $own) (then (f32.store offset=0x1d000 (i32.shl (local.get $own) (i32.const 2)) (f32.add (f32.load offset=0x1d000 (i32.shl (local.get $own) (i32.const 2))) (local.get $s)))))
        (if (i32.and (i32.or (local.get $x) (local.get $w)) (i32.const 2)) (then (local.set $s (f32.const 1))))
        (local.set $h (i32.or (i32.and (local.get $h) (i32.const 3)) (i32.shl (f32.ge (local.get $s) (f32.const 0.999)) (i32.const 2))))
        ;; S8b: a piece takes the room of its stuff's solid
        (if (i32.eqz (local.get $own)) (then (local.set $s (f32.mul (local.get $s) (f32.load offset=0x1404 (i32.shl (i32.load offset=232 (i32.add (i32.const 0x8000) (i32.mul (i32.load offset=8 (local.get $j)) (i32.const 384)))) (i32.const 7)))))))
        (local.set $c (select (local.get $c) (i32.const 0) (i32.and (local.get $x) (i32.const 1)))) (local.set $e (select (local.get $e) (i32.const 0) (i32.and (local.get $w) (i32.const 1))))
        (local.set $s4 (f32x4.splat (local.get $s))) (local.set $t0 (v128.and (f32x4.mul (local.get $t0) (local.get $s4)) (v128.const i32x4 -1 -1 -1 0))) (local.set $t1 (v128.and (f32x4.mul (local.get $t1) (local.get $s4)) (v128.const i32x4 -1 -1 -1 0)))
        (local.set $x (i32.load offset=8 (local.get $j))) (local.set $b (i32.add (i32.const 0x114000) (i32.shl (i32.sub (local.get $m) (i32.const 0x94000)) (i32.const 1))))
        (v128.store (local.get $b) (local.get $t0)) (v128.store offset=16 (local.get $b) (local.get $t1))
        (i32.store (local.get $m) (local.get $c)) (i32.store offset=4 (local.get $m) (local.get $e)) (i32.store offset=8 (local.get $m) (local.get $x)) (i32.store offset=12 (local.get $m) (local.get $h)) (local.set $m (i32.add (local.get $m) (i32.const 16)))
        ;; what one unit of pressure on it moves it: a push along one axis, so its square is the share's, and a turn
        (local.set $x (i32.add (i32.const 0x8000) (i32.mul (local.get $x) (i32.const 384))))
        (local.set $t2 (f32x4.add (f32x4.add (f32x4.mul (v128.load offset=112 (local.get $x)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $t1) (local.get $t1))) (f32x4.mul (v128.load offset=128 (local.get $x)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $t1) (local.get $t1))))
          (f32x4.mul (v128.load offset=144 (local.get $x)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $t1) (local.get $t1)))))
        (local.set $t2 (f32x4.mul (local.get $t1) (local.get $t2)))
        (local.set $s (f32.add (f32.mul (f32.mul (local.get $s) (local.get $s)) (f32.load offset=28 (local.get $x))) (f32.add (f32.add (f32x4.extract_lane 0 (local.get $t2)) (f32x4.extract_lane 1 (local.get $t2))) (f32x4.extract_lane 2 (local.get $t2)))))
        (local.set $c (i32.shl (local.get $c) (i32.const 2))) (local.set $e (i32.shl (local.get $e) (i32.const 2)))
        (f32.store offset=0x1dd6a80 (local.get $c) (f32.add (f32.load offset=0x1dd6a80 (local.get $c)) (local.get $s))) (f32.store offset=0x1dd6a80 (local.get $e) (f32.add (f32.load offset=0x1dd6a80 (local.get $e)) (local.get $s)))))
      (br_if $face (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $end)))))
  (i32.store (i32.const 0x40c) (i32.shr_u (i32.sub (local.get $m) (i32.const 0x94000)) (i32.const 4))) (f32.store (i32.const 0x1dd6a80) (f32.const 0))
  ;; how much of each thing is under water
  (local.set $j (i32.const 4)) (local.set $m (i32.const 0x8180))
  (loop $thing
    (if (i32.load offset=224 (local.get $m)) (then
      (local.set $s (f32.load offset=248 (local.get $m)))
      (f32.store offset=248 (local.get $m) (if (result f32) (f32.gt (local.get $s) (f32.const 0)) (then (f32.div (f32.load offset=0x1d000 (local.get $j)) (local.get $s))) (else (f32.const 0))))))
    (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $thing (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 4))) (i32.const 100))))
  ;; the table holds one over each sum
  (if (i32.gt_u (local.get $out) (i32.const 0x64000)) (then
    (local.set $q (i32.const 0x64000))
    (loop $four
      (local.set $b (i32.shl (i32.load (local.get $q)) (i32.const 2))) (local.set $g (v128.load offset=0x1dd6a80 (local.get $b)))
      (v128.store offset=0x1dd6a80 (local.get $b) (v128.and (f32x4.div (local.get $one) (local.get $g)) (f32x4.gt (local.get $g) (v128.const f32x4 1e-6 1e-6 1e-6 1e-6))))
      (br_if $four (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 4))) (local.get $out)))))))
