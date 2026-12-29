;; =====================================================================================================
;; 35_solids.wat -- tier S8a, call 4, how much of each face and each cell is solid.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Water cannot go where something solid is. Here each face between two cells is told how much of it is covered, and
;;   each cell how much of it stays open. The still solids and the closed sides come first, then the things that move,
;;   then the ice, and each takes only what is left. For every face that a thing or a piece of ice covers, a record
;;   says who covers it and how that one's motion pushes through it. So the water and the thing can push each other.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): a thing floats as deep as its weight says, for these records put it
;;   into the pressure's own equation. The gate P3 holds its bits, P4 what it changed and P0 how deep things float.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 4; B4 (a mover, a part, a shape), B5 (the tent, a ball's soft skin).
;; REFEREE. holon-splash-ref/src/flow.rs `solids`, `cover`; body.rs `gap`; state.rs `tent`, `part_gap`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: su, sv, sw (the solid share of a face), the third number of cc (a middle's open share), nm (the things
;;   near a cell, two at most), ji, jv and njv (the covered faces), byte 248 of a thing (the shares of all its faces,
;;   added). Reads: rows, nrows, ul, ur, wn, wu, wv, ww, wc, cc's ice, iu, iv, iw, lc, ln, world, nworld, nice, nx,
;;   ny, nz, sz, shapes, and a mover's place, hold, turn, scale, soft skin, shape, root and whether it is there.
;;   Working room, four cells side by side, sixteen bytes a number. Ways, not arms, are on the thing's own axes:
;;     0x1d000 a row's fours, 128 bytes each: the way along x to the middles (0, 16, 32) and to the faces across x
;;     (48, 64, 80), what shuts out cells beside its box (96), the arms along x from the middle it turns about (112)
;;     0x1e000 the same along y, to the middles, 0x1e030 to the faces across y; 0x1e060 and 0x1e090 the same along z
;;     0x1e100 the shares of twelve faces, four each across x, y and z; 0x1e130 which of them count, 16 or 0; 0x1e180
;;     who covers them (48 bytes each); 0x1e160 the four arms along x, 0x1e170 the same with the sign turned
;;     0x1e1b0 what a face across x adds to the four whole numbers of its record, 0x1e1c0 across y, 0x1e1d0 across z
;;     0x1e200 a thing's parts made fat by half a row, 0x1e300 the parts near the row at work (32 bytes a part, eight
;;     at most), 0x1e400 four bytes a part: which of four rows it is near
;;     0x20000 a byte a row, each bit for 4, 8 or 16 cells: whether ice lies there; 0x1e1e0 which, as a power of two
;;
;; CALLS.     $xyz, $mover, $mx, $len3 (10_sums.wat).
;; CALLED BY. 99_calls.wat: $c_solids.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (long_list, long_list_of_ice, ice_name_tie, wet_order,
;;            last_long_way, still_wet, steep_side, leap_too_far, no_parts).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   First the still world, then the things by number, then the ice: a middle's open share is a product in that order.
;;   The records go by thing, plane, row and cell, across x before y before z, and then the ice's by the list of rows.
;;   Calls 5 and 6 add along the list. It ends at 32,768. $solids_cover writes all twelve faces of four cells and
;;   moves on past those that count, so it is called only where twelve more have room. Else, and where two pieces of
;;   ice share the twelve, $solids_each writes them one by one. A face past the end keeps its share and has no record.
;;   Byte 248 of a thing is 0 before anything else. It adds every share in the same order, before the cut to what is
;;   left, in cells not at work too. A thing's box is walked in fours from a multiple of four, as the stretches are,
;;   so all four are at work or none. A row, a part or a stretch of cells is passed over only where the thing is
;;   farther than 2 cells and the slack. With both places for a name taken, the second is written over. Of two cells
;;   with as many votes the upper one, to which the face belongs, names the ice; without a name the face gets none.
;;
;; CONSTANTS. In cells: 1.6 how far past its hold a thing is looked for and how deep a middle asks for its faces, 1.1
;;   how far out; 2 how near a thing leaves its name; 1e9 the distance to nothing. 0.5 a face's share with its middle
;;   at the skin. 0.05 and 1e-5 the slack for rounding. 1.0001 the most the distance can change a cell; past it all is
;;   walked. Over 0.02 of a face ice counts. With a half space's way out 3 or longer no cell skips the still world.
;; =====================================================================================================

;; twelve faces of four cells from $c on, all covered by mover $l: the arms $x $y $z from its middle to the cells'. $own: the
;; thing itself, eight places up. Every face is written; one that does not count is written over by the next
(func $solids_cover (param $c i32) (param $l i32) (param $own i32) (param $x v128) (param $y f32) (param $z f32)
  (local $n i32) (local $j i32) (local $k i32) (local $ja v128) (local $jb v128) (local $jc v128) (local $ha v128) (local $hb v128) (local $hc v128) (local $ea v128) (local $eb v128) (local $ec v128) (local $on v128)
  (local.set $n (i32.shl (i32.load (i32.const 0x40c)) (i32.const 4)))
  (v128.store (i32.const 0x1e160) (local.get $x)) (v128.store (i32.const 0x1e170) (f32x4.neg (local.get $x)))
  (local.set $jc (i32x4.replace_lane 3 (i32x4.replace_lane 2 (i32x4.splat (local.get $c)) (local.get $l)) (local.get $own)))
  (local.set $ja (i32x4.add (local.get $jc) (v128.load (i32.const 0x1e1b0)))) (local.set $jb (i32x4.add (local.get $jc) (v128.load (i32.const 0x1e1c0)))) (local.set $jc (i32x4.add (local.get $jc) (v128.load (i32.const 0x1e1d0))))
  (local.set $ha (f32x4.replace_lane 2 (f32x4.replace_lane 1 (v128.const f32x4 0 0 0 0) (local.get $z)) (f32.neg (local.get $y))))
  (local.set $hb (f32x4.replace_lane 0 (v128.const f32x4 0 0 0 0) (f32.neg (local.get $z)))) (local.set $hc (f32x4.replace_lane 0 (v128.const f32x4 0 0 0 0) (local.get $y)))
  (local.set $ea (v128.const f32x4 1 0 0 0)) (local.set $eb (v128.const f32x4 0 1 0 0)) (local.set $ec (v128.const f32x4 0 0 1 0)) (local.set $on (v128.const i32x4 1 1 0 0))
  (loop $cell
    (local.set $j (i32.shl (local.get $n) (i32.const 1)))
    (v128.store offset=0x94000 (local.get $n) (local.get $ja)) (v128.store offset=0x114000 (local.get $j) (v128.load32_lane offset=0x1e100 3 (local.get $k) (local.get $ea))) (v128.store offset=0x114010 (local.get $j) (local.get $ha))
    (local.set $n (i32.add (local.get $n) (i32.load offset=0x1e130 (local.get $k)))) (local.set $j (i32.shl (local.get $n) (i32.const 1)))
    (v128.store offset=0x94000 (local.get $n) (local.get $jb)) (v128.store offset=0x114000 (local.get $j) (v128.load32_lane offset=0x1e110 3 (local.get $k) (local.get $eb))) (v128.store offset=0x114010 (local.get $j) (v128.load32_lane offset=0x1e160 2 (local.get $k) (local.get $hb)))
    (local.set $n (i32.add (local.get $n) (i32.load offset=0x1e140 (local.get $k)))) (local.set $j (i32.shl (local.get $n) (i32.const 1)))
    (v128.store offset=0x94000 (local.get $n) (local.get $jc)) (v128.store offset=0x114000 (local.get $j) (v128.load32_lane offset=0x1e120 3 (local.get $k) (local.get $ec))) (v128.store offset=0x114010 (local.get $j) (v128.load32_lane offset=0x1e170 1 (local.get $k) (local.get $hc)))
    (local.set $n (i32.add (local.get $n) (i32.load offset=0x1e150 (local.get $k))))
    (local.set $ja (i32x4.add (local.get $ja) (local.get $on))) (local.set $jb (i32x4.add (local.get $jb) (local.get $on))) (local.set $jc (i32x4.add (local.get $jc) (local.get $on)))
    (br_if $cell (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 4))) (i32.const 16))))
  (i32.store (i32.const 0x40c) (i32.shr_u (local.get $n) (i32.const 4))))

;; the same twelve faces one by one: each has the mover that 0x1e180 names, and only those that count and have room are written.
;; $x the middle of the first cell, last lane zero
(func $solids_each (param $c i32) (param $own i32) (param $x v128) (local $n i32) (local $k i32) (local $l i32) (local $q v128)
  (local.set $n (i32.load (i32.const 0x40c)))
  (loop $cell
    (if (i32.and (i32.ne (i32.load offset=0x1e130 (local.get $k)) (i32.const 0)) (i32.lt_u (local.get $n) (i32.const 32768))) (then
      (local.set $l (i32.load offset=0x1e180 (local.get $k))) (local.set $q (call $xyz (f32x4.sub (local.get $x) (v128.load (call $mover (local.get $l))))))
      (v128.store offset=0x94000 (i32.shl (local.get $n) (i32.const 4)) (i32x4.add (i32x4.replace_lane 3 (i32x4.replace_lane 2 (i32x4.splat (local.get $c)) (local.get $l)) (local.get $own)) (v128.load (i32.const 0x1e1b0))))
      (v128.store offset=0x114000 (i32.shl (local.get $n) (i32.const 5)) (v128.load32_lane offset=0x1e100 3 (local.get $k) (v128.const f32x4 1 0 0 0)))
      (v128.store offset=0x114010 (i32.shl (local.get $n) (i32.const 5)) (v128.xor (i8x16.shuffle 12 13 14 15 8 9 10 11 4 5 6 7 12 13 14 15 (local.get $q) (local.get $q)) (v128.const i32x4 0 0 0x80000000 0)))
      (local.set $n (i32.add (local.get $n) (i32.const 1)))))
    (if (i32.and (i32.ne (i32.load offset=0x1e140 (local.get $k)) (i32.const 0)) (i32.lt_u (local.get $n) (i32.const 32768))) (then
      (local.set $l (i32.load offset=0x1e190 (local.get $k))) (local.set $q (call $xyz (f32x4.sub (local.get $x) (v128.load (call $mover (local.get $l))))))
      (v128.store offset=0x94000 (i32.shl (local.get $n) (i32.const 4)) (i32x4.add (i32x4.replace_lane 3 (i32x4.replace_lane 2 (i32x4.splat (local.get $c)) (local.get $l)) (local.get $own)) (v128.load (i32.const 0x1e1c0))))
      (v128.store offset=0x114000 (i32.shl (local.get $n) (i32.const 5)) (v128.load32_lane offset=0x1e110 3 (local.get $k) (v128.const f32x4 0 1 0 0)))
      (v128.store offset=0x114010 (i32.shl (local.get $n) (i32.const 5)) (v128.xor (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 12 13 14 15 (local.get $q) (local.get $q)) (v128.const i32x4 0x80000000 0 0 0)))
      (local.set $n (i32.add (local.get $n) (i32.const 1)))))
    (if (i32.and (i32.ne (i32.load offset=0x1e150 (local.get $k)) (i32.const 0)) (i32.lt_u (local.get $n) (i32.const 32768))) (then
      (local.set $l (i32.load offset=0x1e1a0 (local.get $k))) (local.set $q (call $xyz (f32x4.sub (local.get $x) (v128.load (call $mover (local.get $l))))))
      (v128.store offset=0x94000 (i32.shl (local.get $n) (i32.const 4)) (i32x4.add (i32x4.replace_lane 3 (i32x4.replace_lane 2 (i32x4.splat (local.get $c)) (local.get $l)) (local.get $own)) (v128.load (i32.const 0x1e1d0))))
      (v128.store offset=0x114000 (i32.shl (local.get $n) (i32.const 5)) (v128.load32_lane offset=0x1e120 3 (local.get $k) (v128.const f32x4 0 0 1 0)))
      (v128.store offset=0x114010 (i32.shl (local.get $n) (i32.const 5)) (v128.xor (i8x16.shuffle 4 5 6 7 0 1 2 3 12 13 14 15 12 13 14 15 (local.get $q) (local.get $q)) (v128.const i32x4 0 0x80000000 0 0)))
      (local.set $n (i32.add (local.get $n) (i32.const 1)))))
    (local.set $c (i32.add (local.get $c) (i32.const 1))) (local.set $x (f32x4.add (local.get $x) (v128.const f32x4 1 0 0 0)))
    (br_if $cell (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 4))) (i32.const 16))))
  (i32.store (i32.const 0x40c) (local.get $n)))

;; the arms $v along the thing's own axes: times row $r of its turn, three stores from $to
(func $solids_row (param $to i32) (param $r i32) (param $v v128)
  (v128.store (local.get $to) (f32x4.mul (local.get $v) (v128.load32_splat (local.get $r)))) (v128.store offset=16 (local.get $to) (f32x4.mul (local.get $v) (v128.load32_splat offset=4 (local.get $r)))) (v128.store offset=32 (local.get $to) (f32x4.mul (local.get $v) (v128.load32_splat offset=8 (local.get $r)))))

;; thing $b, at $m: the cells it is near, the middles it fills, the faces it covers
(func $solids_thing (param $b i32) (param $m i32)
  (local $p i32) (local $pe i32) (local $h i32) (local $he i32) (local $i i32) (local $j i32) (local $k i32) (local $i0 i32) (local $i1 i32) (local $j0 i32) (local $j1 i32) (local $k1 i32) (local $c i32) (local $l i32) (local $r i32) (local $t i32) (local $u i32) (local $n i32) (local $w i32)
  (local $face i32) (local $xo i32) (local $ao i32) (local $bo i32) (local $rows i32) (local $live i32) (local $root i32) (local $ny i32) (local $nx i32)
  (local $all f32) (local $slack f32) (local $per f32) (local $f f32) (local $ay f32) (local $az f32)
  (local $x v128) (local $y v128) (local $z v128) (local $d v128) (local $g v128) (local $s v128) (local $v v128) (local $q v128) (local $near v128) (local $size v128) (local $ib v128) (local $soft v128) (local $one v128) (local $none v128) (local $half v128) (local $names v128) (local $firsts v128)
  (f32.store offset=248 (local.get $m) (f32.const 0))
  (local.set $nx (i32.load (i32.const 0x450))) (local.set $ny (i32.load (i32.const 0x454))) (local.set $one (v128.const f32x4 1 1 1 1))
  (local.set $p (i32.add (i32.const 0xe010) (i32.mul (i32.load offset=232 (local.get $m)) (i32.const 272)))) (local.set $pe (i32.add (local.get $p) (i32.shl (i32.load (i32.sub (local.get $p) (i32.const 16))) (i32.const 5))))
  ;; its box: the first cell along each axis and the one after the last, inside the grid
  (local.set $x (v128.load (local.get $m))) (local.set $d (f32x4.splat (f32.add (f32.load offset=12 (local.get $m)) (f32.const 1.6))))
  (local.set $y (i32x4.trunc_sat_f32x4_s (f32x4.pmax (f32x4.floor (f32x4.sub (local.get $x) (local.get $d))) (local.get $one))))
  (local.set $z (i32x4.min_s (i32x4.trunc_sat_f32x4_s (f32x4.pmax (f32x4.ceil (f32x4.add (local.get $x) (local.get $d))) (local.get $one))) (i32x4.sub (v128.load (i32.const 0x450)) (v128.const i32x4 1 1 1 1))))
  (if (i32.or (i32.and (i32x4.bitmask (i32x4.ge_s (local.get $y) (local.get $z))) (i32.const 7)) (i32.ge_u (local.get $p) (local.get $pe))) (then (return)))
  (local.set $i0 (i32x4.extract_lane 0 (local.get $y))) (local.set $j0 (i32x4.extract_lane 1 (local.get $y))) (local.set $k (i32x4.extract_lane 2 (local.get $y))) (local.set $i1 (i32x4.extract_lane 0 (local.get $z))) (local.set $j1 (i32x4.extract_lane 1 (local.get $z))) (local.set $k1 (i32x4.extract_lane 2 (local.get $z)))
  (local.set $root (call $mover (i32.load offset=236 (local.get $m))))
  (local.set $size (v128.load32_splat offset=188 (local.get $m))) (local.set $ib (v128.load32_splat offset=172 (local.get $m))) (local.set $soft (v128.load32_splat offset=184 (local.get $m)))
  (local.set $half (v128.const f32x4 0.5 0.5 0.5 0.5)) (local.set $names (i16x8.splat (local.get $b))) (local.set $firsts (i16x8.splat (i32.const 255)))
  ;; the blocks of a row
  (local.set $i (i32.and (local.get $i0) (i32.const -4)))
  (loop $blocks
    (local.set $v (i32x4.add (i32x4.splat (local.get $i)) (v128.const i32x4 0 1 2 3))) (local.set $t (i32.add (i32.const 0x1d000) (i32.shl (local.get $i) (i32.const 5))))
    (v128.store offset=96 (local.get $t) (v128.bitselect (v128.const f32x4 1e9 1e9 1e9 1e9) (v128.const f32x4 -inf -inf -inf -inf) (v128.or (i32x4.lt_s (local.get $v) (i32x4.splat (local.get $i0))) (i32x4.ge_s (local.get $v) (i32x4.splat (local.get $i1))))))
    (local.set $v (f32x4.convert_i32x4_s (local.get $v))) (local.set $x (v128.load32_splat (local.get $m)))
    (call $solids_row (local.get $t) (i32.add (local.get $m) (i32.const 64)) (f32x4.sub (f32x4.add (local.get $v) (local.get $half)) (local.get $x)))
    (call $solids_row (i32.add (local.get $t) (i32.const 48)) (i32.add (local.get $m) (i32.const 64)) (f32x4.sub (local.get $v) (local.get $x)))
    (v128.store offset=112 (local.get $t) (f32x4.sub (f32x4.add (local.get $v) (local.get $half)) (v128.load32_splat (local.get $root))))
    (br_if $blocks (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 4))) (local.get $i1))))
  ;; a row is far from a part when its middle is, from the part made fat by half the row's length along each of the part's axes.
  ;; $per: how fast the distance can change from cell to cell; $slack: more than all that rounding can do. Where it can change
  ;; by more than one (a turn that is no true turn, a flat part with a long way out), all is walked cell by cell
  (local.set $v (f32x4.mul (f32x4.abs (f32x4.mul (v128.load offset=64 (local.get $m)) (local.get $size))) (f32x4.splat (f32.mul (f32.convert_i32_u (i32.sub (i32.sub (local.get $i1) (local.get $i0)) (i32.const 1))) (f32.const 0.5)))))
  (local.set $per (f32.const 1)) (local.set $slack (f32.const 0.05)) (local.set $h (local.get $p)) (local.set $t (i32.const 0x1e200))
  (loop $fat
    (local.set $x (v128.load (local.get $h))) (local.set $y (v128.load offset=16 (local.get $h))) (local.set $f (f32x4.extract_lane 3 (local.get $y)))
    (if (i32.eqz (i32x4.extract_lane 3 (local.get $x))) (then (local.set $y (f32x4.splat (local.get $f)))))
    (if (i32.gt_u (i32x4.extract_lane 3 (local.get $x)) (i32.const 1)) (then (local.set $per (call $mx (local.get $per) (call $len3 (local.get $y))))))
    (v128.store (local.get $t) (local.get $x)) (v128.store offset=16 (local.get $t) (f32x4.replace_lane 3 (f32x4.add (local.get $y) (local.get $v)) (local.get $f)))
    (local.set $z (f32x4.add (f32x4.abs (local.get $x)) (f32x4.abs (local.get $y))))
    (local.set $slack (f32.add (local.get $slack) (f32.mul (f32.const 1e-5) (f32.abs (f32.mul (f32.load offset=172 (local.get $m)) (f32.add (f32.add (f32x4.extract_lane 0 (local.get $z)) (f32x4.extract_lane 1 (local.get $z))) (f32x4.extract_lane 2 (local.get $z))))))))
    (local.set $t (i32.add (local.get $t) (i32.const 32))) (br_if $fat (i32.lt_u (local.tee $h (i32.add (local.get $h) (i32.const 32))) (local.get $pe))))
  (local.set $per (f32.mul (f32.mul (local.get $per) (f32.abs (f32.mul (f32.load offset=188 (local.get $m)) (f32.load offset=172 (local.get $m))))) (call $len3 (v128.load offset=64 (local.get $m)))))
  (if (i32.eqz (i32.and (f32.lt (local.get $per) (f32.const 1.0001)) (f32.gt (f32.load offset=172 (local.get $m)) (f32.const 0)))) (then (local.set $slack (f32.const inf))))
  (loop $layers
    (local.set $f (f32.convert_i32_u (local.get $k))) (local.set $az (f32.sub (f32.add (local.get $f) (f32.const 0.5)) (f32.load offset=8 (local.get $root))))
    (call $solids_row (i32.const 0x1e060) (i32.add (local.get $m) (i32.const 96)) (f32x4.splat (f32.sub (f32.add (local.get $f) (f32.const 0.5)) (f32.load offset=8 (local.get $m)))))
    (call $solids_row (i32.const 0x1e090) (i32.add (local.get $m) (i32.const 96)) (f32x4.splat (f32.sub (local.get $f) (f32.load offset=8 (local.get $m)))))
    (local.set $j (local.get $j0))
    (loop $four
      ;; which of these four rows each part is near
      (local.set $v (f32x4.splat (f32.sub (f32.mul (f32.convert_i32_u (i32.add (local.get $i0) (local.get $i1))) (f32.const 0.5)) (f32.load (local.get $m)))))
      (local.set $q (f32x4.sub (f32x4.add (f32x4.convert_i32x4_s (i32x4.add (i32x4.splat (local.get $j)) (v128.const i32x4 0 1 2 3))) (local.get $half)) (v128.load32_splat offset=4 (local.get $m))))
      (local.set $x (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (local.get $v) (v128.load32_splat offset=64 (local.get $m))) (f32x4.mul (local.get $q) (v128.load32_splat offset=80 (local.get $m)))) (v128.load (i32.const 0x1e060))) (local.get $size)))
      (local.set $y (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (local.get $v) (v128.load32_splat offset=68 (local.get $m))) (f32x4.mul (local.get $q) (v128.load32_splat offset=84 (local.get $m)))) (v128.load (i32.const 0x1e070))) (local.get $size)))
      (local.set $z (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (local.get $v) (v128.load32_splat offset=72 (local.get $m))) (f32x4.mul (local.get $q) (v128.load32_splat offset=88 (local.get $m)))) (v128.load (i32.const 0x1e080))) (local.get $size)))
      (local.set $rows (i32.const 0)) (local.set $h (local.get $p)) (local.set $t (i32.const 0))
      (loop $fat
        (local.set $w (i32.const 15))
        (if (i32.lt_u (i32.load offset=0x1e20c (local.get $t)) (i32.const 2)) (then
          (local.set $q (v128.load32_splat offset=0x1e21c (local.get $t)))
          (local.set $d (f32x4.add (f32x4.sub (f32x4.abs (f32x4.sub (local.get $x) (v128.load32_splat offset=0x1e200 (local.get $t)))) (v128.load32_splat offset=0x1e210 (local.get $t))) (local.get $q)))
          (local.set $g (f32x4.add (f32x4.sub (f32x4.abs (f32x4.sub (local.get $y) (v128.load32_splat offset=0x1e204 (local.get $t)))) (v128.load32_splat offset=0x1e214 (local.get $t))) (local.get $q)))
          (local.set $s (f32x4.add (f32x4.sub (f32x4.abs (f32x4.sub (local.get $z) (v128.load32_splat offset=0x1e208 (local.get $t)))) (v128.load32_splat offset=0x1e218 (local.get $t))) (local.get $q)))
          (local.set $v (f32x4.pmin (f32x4.pmax (f32x4.pmax (local.get $d) (local.get $g)) (local.get $s)) (local.get $none)))
          (local.set $d (f32x4.pmax (local.get $d) (local.get $none))) (local.set $g (f32x4.pmax (local.get $g) (local.get $none))) (local.set $s (f32x4.pmax (local.get $s) (local.get $none)))
          (local.set $d (f32x4.sub (f32x4.add (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $d) (local.get $d)) (f32x4.mul (local.get $g) (local.get $g))) (f32x4.mul (local.get $s) (local.get $s)))) (local.get $v)) (local.get $q)))
          (local.set $w (i32.xor (i32x4.bitmask (f32x4.gt (f32x4.sub (f32x4.mul (local.get $d) (local.get $ib)) (local.get $soft)) (f32x4.splat (f32.add (f32.const 2) (local.get $slack))))) (i32.const 15)))))
        (i32.store offset=0x1e400 (i32.shr_u (local.get $t) (i32.const 3)) (local.get $w)) (local.set $rows (i32.or (local.get $rows) (local.get $w)))
        (local.set $t (i32.add (local.get $t) (i32.const 32))) (br_if $fat (i32.lt_u (local.tee $h (i32.add (local.get $h) (i32.const 32))) (local.get $pe))))
      (if (i32.lt_u (i32.sub (local.get $j1) (local.get $j)) (i32.const 4)) (then (local.set $rows (i32.and (local.get $rows) (i32.sub (i32.shl (i32.const 1) (i32.sub (local.get $j1) (local.get $j))) (i32.const 1))))))
      (if (local.get $rows) (then (loop $row
        (local.set $n (i32.ctz (local.get $rows))) (local.set $rows (i32.and (local.get $rows) (i32.sub (local.get $rows) (i32.const 1)))) (local.set $f (f32.convert_i32_u (i32.add (local.get $j) (local.get $n))))
        ;; the parts near this row, side by side
        (local.set $h (local.get $p)) (local.set $t (i32.const 0)) (local.set $he (i32.const 0x1e300))
        (loop $parts
          (if (i32.and (i32.shr_u (i32.load offset=0x1e400 (local.get $t)) (local.get $n)) (i32.const 1)) (then
            (v128.store (local.get $he) (v128.load (local.get $h))) (v128.store offset=16 (local.get $he) (v128.load offset=16 (local.get $h))) (local.set $he (i32.add (local.get $he) (i32.const 32)))))
          (local.set $t (i32.add (local.get $t) (i32.const 4))) (br_if $parts (i32.lt_u (local.tee $h (i32.add (local.get $h) (i32.const 32))) (local.get $pe))))
        (local.set $ay (f32.sub (f32.add (local.get $f) (f32.const 0.5)) (f32.load offset=4 (local.get $root))))
        (call $solids_row (i32.const 0x1e000) (i32.add (local.get $m) (i32.const 80)) (f32x4.splat (f32.sub (f32.add (local.get $f) (f32.const 0.5)) (f32.load offset=4 (local.get $m)))))
        (call $solids_row (i32.const 0x1e030) (i32.add (local.get $m) (i32.const 80)) (f32x4.splat (f32.sub (local.get $f) (f32.load offset=4 (local.get $m)))))
        (local.set $t (i32.add (i32.add (local.get $j) (local.get $n)) (i32.mul (local.get $ny) (local.get $k)))) (local.set $l (i32.load8_u offset=0x34000 (local.get $t))) (local.set $r (i32.load8_u offset=0x38000 (local.get $t))) (local.set $c (i32.mul (local.get $nx) (local.get $t)))
        (local.set $i (i32.and (local.get $i0) (i32.const -4)))
        (block $done (loop $block
          (local.set $t (i32.shl (local.get $i) (i32.const 5))) (local.set $face (i32.const 0)) (local.set $xo (i32.const 0)) (local.set $ao (i32.const 0)) (local.set $bo (i32.const 0))
          ;; four times the same sum: how far the four middles are from the skin, then the faces across x, y and z
          (loop $points
            (local.set $u (i32.add (local.get $t) (local.get $xo)))
            (local.set $x (f32x4.mul (f32x4.add (f32x4.add (v128.load offset=0x1d000 (local.get $u)) (v128.load offset=0x1e000 (local.get $ao))) (v128.load offset=0x1e060 (local.get $bo))) (local.get $size)))
            (local.set $y (f32x4.mul (f32x4.add (f32x4.add (v128.load offset=0x1d010 (local.get $u)) (v128.load offset=0x1e010 (local.get $ao))) (v128.load offset=0x1e070 (local.get $bo))) (local.get $size)))
            (local.set $z (f32x4.mul (f32x4.add (f32x4.add (v128.load offset=0x1d020 (local.get $u)) (v128.load offset=0x1e020 (local.get $ao))) (v128.load offset=0x1e080 (local.get $bo))) (local.get $size)))
            (local.set $g (v128.const f32x4 1e9 1e9 1e9 1e9)) (local.set $h (i32.const 0x1e300))
            (loop $part
              (local.set $d (f32x4.sub (local.get $x) (v128.load32_splat (local.get $h)))) (local.set $v (f32x4.sub (local.get $y) (v128.load32_splat offset=4 (local.get $h)))) (local.set $s (f32x4.sub (local.get $z) (v128.load32_splat offset=8 (local.get $h))))
              (local.set $u (i32.load offset=12 (local.get $h))) (local.set $q (v128.load32_splat offset=28 (local.get $h)))
              (if (i32.eqz (local.get $u))
                (then (local.set $d (f32x4.sub (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $d) (local.get $d)) (f32x4.mul (local.get $v) (local.get $v))) (f32x4.mul (local.get $s) (local.get $s)))) (local.get $q))))
              (else (if (i32.eq (local.get $u) (i32.const 1))
                (then
                  (local.set $d (f32x4.add (f32x4.sub (f32x4.abs (local.get $d)) (v128.load32_splat offset=16 (local.get $h))) (local.get $q))) (local.set $v (f32x4.add (f32x4.sub (f32x4.abs (local.get $v)) (v128.load32_splat offset=20 (local.get $h))) (local.get $q)))
                  (local.set $s (f32x4.add (f32x4.sub (f32x4.abs (local.get $s)) (v128.load32_splat offset=24 (local.get $h))) (local.get $q)))
                  (local.set $q (f32x4.pmin (f32x4.pmax (f32x4.pmax (local.get $d) (local.get $v)) (local.get $s)) (local.get $none)))
                  (local.set $d (f32x4.pmax (local.get $d) (local.get $none))) (local.set $v (f32x4.pmax (local.get $v) (local.get $none))) (local.set $s (f32x4.pmax (local.get $s) (local.get $none)))
                  (local.set $d (f32x4.sub (f32x4.add (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $d) (local.get $d)) (f32x4.mul (local.get $v) (local.get $v))) (f32x4.mul (local.get $s) (local.get $s)))) (local.get $q)) (v128.load32_splat offset=28 (local.get $h)))))
                (else (local.set $d (f32x4.add (f32x4.add (f32x4.mul (local.get $d) (v128.load32_splat offset=16 (local.get $h))) (f32x4.mul (local.get $v) (v128.load32_splat offset=20 (local.get $h)))) (f32x4.mul (local.get $s) (v128.load32_splat offset=24 (local.get $h)))))))))
              (local.set $g (f32x4.pmin (local.get $g) (local.get $d))) (br_if $part (i32.lt_u (local.tee $h (i32.add (local.get $h) (i32.const 32))) (local.get $he))))
            (local.set $d (f32x4.sub (f32x4.mul (local.get $g) (local.get $ib)) (local.get $soft)))
            (if (i32.eqz (local.get $face)) (then
              (local.set $d (f32x4.pmax (local.get $d) (v128.load offset=0x1d060 (local.get $t)))) (local.set $g (f32x4.gt (local.get $d) (v128.const f32x4 2 2 2 2)))
              ;; all four are far: on to where the distance can first be small again
              (if (i32.eq (i32x4.bitmask (local.get $g)) (i32.const 15)) (then
                (local.set $i (i32.add (i32.add (local.get $i) (i32.const 4)) (i32.and (i32.trunc_sat_f32_u (f32.sub (f32.sub (f32x4.extract_lane 3 (local.get $d)) (f32.const 2)) (local.get $slack))) (i32.const 0x3ffffffc))))
                (br_if $block (i32.lt_u (local.get $i) (local.get $i1))) (br $done)))
              (local.set $live (i32.and (i32.ge_u (local.get $i) (local.get $l)) (i32.lt_u (local.get $i) (local.get $r))))
              (if (local.get $live) (then
                ;; its name goes to the first place of two if that is free, else to the second, whoever stands there; the middle keeps what the tent leaves open
                (local.set $w (i32.shl (i32.add (local.get $c) (local.get $i)) (i32.const 1)))
                (local.set $v (v128.load64_zero offset=0x0b75540 (local.get $w))) (local.set $s (v128.and (local.get $v) (local.get $firsts)))
                (v128.store64_lane offset=0x0b75540 0 (local.get $w) (v128.bitselect (local.get $v)
                  (v128.bitselect (v128.or (local.get $v) (local.get $names)) (v128.or (local.get $s) (i16x8.shl (local.get $names) (i32.const 8))) (i16x8.eq (local.get $s) (local.get $none)))
                  (i16x8.narrow_i32x4_s (local.get $g) (local.get $g))))
                (local.set $s (f32x4.pmax (f32x4.sub (local.get $one) (f32x4.abs (local.get $d))) (local.get $none))) (local.set $s (f32x4.mul (local.get $half) (f32x4.mul (local.get $s) (local.get $s))))
                (local.set $s (f32x4.sub (local.get $one) (v128.bitselect (local.get $s) (f32x4.sub (local.get $one) (local.get $s)) (f32x4.ge (local.get $d) (local.get $none)))))
                (local.set $w (i32.shl (local.get $w) (i32.const 3)))
                (local.set $s (f32x4.mul (local.get $s) (v128.load32_lane offset=0x0bd56b8 3 (local.get $w) (v128.load32_lane offset=0x0bd56a8 2 (local.get $w) (v128.load32_lane offset=0x0bd5698 1 (local.get $w) (v128.load32_zero offset=0x0bd5688 (local.get $w)))))))
                (v128.store32_lane offset=0x0bd5688 0 (local.get $w) (local.get $s)) (v128.store32_lane offset=0x0bd5698 1 (local.get $w) (local.get $s)) (v128.store32_lane offset=0x0bd56a8 2 (local.get $w) (local.get $s)) (v128.store32_lane offset=0x0bd56b8 3 (local.get $w) (local.get $s))))
              ;; the cells at the skin ask for their faces
              (local.set $near (v128.not (v128.or (f32x4.gt (local.get $d) (v128.const f32x4 1.1 1.1 1.1 1.1)) (f32x4.lt (local.get $d) (v128.const f32x4 -1.6 -1.6 -1.6 -1.6)))))
              (if (v128.any_true (local.get $near)) (then (local.set $face (i32.const 1)) (local.set $xo (i32.const 48)) (br $points))))
            (else
              (v128.store offset=0x1e0f0 (i32.shl (local.get $face) (i32.const 4)) (v128.and (local.get $near) (f32x4.pmin (f32x4.pmax (f32x4.sub (local.get $half) (local.get $d)) (local.get $none)) (local.get $one))))
              (local.set $face (i32.add (local.get $face) (i32.const 1))) (local.set $xo (i32.const 0)) (local.set $ao (select (i32.const 48) (i32.const 0) (i32.eq (local.get $face) (i32.const 2)))) (local.set $bo (select (i32.const 48) (i32.const 0) (i32.eq (local.get $face) (i32.const 3))))
              (br_if $points (i32.lt_u (local.get $face) (i32.const 4)))
              ;; the covered skin, cell by cell and x before y before z
              (local.set $all (f32.add (f32.add (f32.add (f32.add (f32.add (f32.add (f32.add (f32.add (f32.add (f32.add (f32.add (f32.add (local.get $all)
                (f32.load (i32.const 0x1e100))) (f32.load (i32.const 0x1e110))) (f32.load (i32.const 0x1e120))) (f32.load (i32.const 0x1e104))) (f32.load (i32.const 0x1e114))) (f32.load (i32.const 0x1e124)))
                (f32.load (i32.const 0x1e108))) (f32.load (i32.const 0x1e118))) (f32.load (i32.const 0x1e128))) (f32.load (i32.const 0x1e10c))) (f32.load (i32.const 0x1e11c))) (f32.load (i32.const 0x1e12c))))
              (if (local.get $live) (then
                ;; no face gets more than what is left of it
                (local.set $w (i32.shl (i32.add (local.get $c) (local.get $i)) (i32.const 2)))
                (local.set $v (v128.load offset=0x1655e00 (local.get $w))) (local.set $s (f32x4.pmin (v128.load (i32.const 0x1e100)) (f32x4.sub (local.get $one) (local.get $v)))) (local.set $g (f32x4.gt (local.get $s) (local.get $none))) (local.set $x (local.get $g))
                (v128.store offset=0x1655e00 (local.get $w) (f32x4.add (local.get $v) (v128.and (local.get $s) (local.get $g)))) (v128.store (i32.const 0x1e100) (local.get $s)) (v128.store (i32.const 0x1e130) (v128.and (local.get $g) (v128.const i32x4 16 16 16 16)))
                (local.set $v (v128.load offset=0x1715f40 (local.get $w))) (local.set $s (f32x4.pmin (v128.load (i32.const 0x1e110)) (f32x4.sub (local.get $one) (local.get $v)))) (local.set $g (f32x4.gt (local.get $s) (local.get $none))) (local.set $x (v128.or (local.get $x) (local.get $g)))
                (v128.store offset=0x1715f40 (local.get $w) (f32x4.add (local.get $v) (v128.and (local.get $s) (local.get $g)))) (v128.store (i32.const 0x1e110) (local.get $s)) (v128.store (i32.const 0x1e140) (v128.and (local.get $g) (v128.const i32x4 16 16 16 16)))
                (local.set $v (v128.load offset=0x17d6080 (local.get $w))) (local.set $s (f32x4.pmin (v128.load (i32.const 0x1e120)) (f32x4.sub (local.get $one) (local.get $v)))) (local.set $g (f32x4.gt (local.get $s) (local.get $none))) (local.set $x (v128.or (local.get $x) (local.get $g)))
                (v128.store offset=0x17d6080 (local.get $w) (f32x4.add (local.get $v) (v128.and (local.get $s) (local.get $g)))) (v128.store (i32.const 0x1e120) (local.get $s)) (v128.store (i32.const 0x1e150) (v128.and (local.get $g) (v128.const i32x4 16 16 16 16)))
                (if (v128.any_true (local.get $x)) (then
                  (if (i32.lt_u (i32.load (i32.const 0x40c)) (i32.const 32757))
                    (then (call $solids_cover (i32.add (local.get $c) (local.get $i)) (i32.load offset=236 (local.get $m)) (i32.shl (local.get $b) (i32.const 8)) (v128.load offset=0x1d070 (local.get $t)) (local.get $ay) (local.get $az)))
                    (else
                      (local.set $v (i32x4.splat (i32.load offset=236 (local.get $m)))) (v128.store (i32.const 0x1e180) (local.get $v)) (v128.store (i32.const 0x1e190) (local.get $v)) (v128.store (i32.const 0x1e1a0) (local.get $v))
                      (call $solids_each (i32.add (local.get $c) (local.get $i)) (i32.shl (local.get $b) (i32.const 8))
                        (f32x4.add (f32x4.replace_lane 2 (f32x4.replace_lane 1 (f32x4.replace_lane 0 (local.get $none) (f32.convert_i32_u (local.get $i))) (local.get $f)) (f32.convert_i32_u (local.get $k))) (v128.const f32x4 0.5 0.5 0.5 0))))))))))))
          (br_if $block (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 4))) (local.get $i1)))))
        (br_if $row (local.get $rows)))))
      (br_if $four (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 4))) (local.get $j1))))
    (br_if $layers (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $k1))))
  (f32.store offset=248 (local.get $m) (local.get $all)))

;; the ice: it fills the middles by its share, and covers a face in the name of that of its two cells with more votes, the upper one
;; where both have as many.
;; $perx, $pery: 2^32 over nx and over ny, rounded up: what they times a number under 2^18 leaves above 2^32 is the number over nx, over ny
(func $solids_ice (param $perx i64) (param $pery i64)
  (local $q i32) (local $qe i32) (local $r i32) (local $c i32) (local $e i32) (local $t i32) (local $u i32) (local $l i32) (local $name i32) (local $nx i32) (local $ny i32) (local $sz i32) (local $m i32) (local $parts i32) (local $part i32) (local $from i32) (local $to i32) (local $row i32) (local $y f32) (local $z f32)
  (local $a v128) (local $b v128) (local $h v128) (local $one v128) (local $none v128) (local $few v128) (local $x v128) (local $lc v128) (local $ln v128) (local $g v128) (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $m0 v128) (local $m1 v128) (local $m2 v128) (local $l0 v128) (local $l1 v128) (local $l2 v128) (local $sixteen v128)
  (local.set $nx (i32.load (i32.const 0x450))) (local.set $ny (i32.load (i32.const 0x454))) (local.set $sz (i32.load (i32.const 0x45c))) (local.set $part (i32.load (i32.const 0x1e1e0)))
  (local.set $one (v128.const f32x4 1 1 1 1)) (local.set $few (v128.const f32x4 0.02 0.02 0.02 0.02)) (local.set $sixteen (v128.const i32x4 16 16 16 16))
  (local.set $q (i32.const 0x44000)) (local.set $qe (i32.add (local.get $q) (i32.shl (i32.load (i32.const 0x404)) (i32.const 3))))
  (block $end (loop $row (br_if $end (i32.ge_u (local.get $q) (local.get $qe)))
    (local.set $from (i32.load (local.get $q))) (local.set $to (i32.load offset=4 (local.get $q))) (local.set $q (i32.add (local.get $q) (i32.const 8))) (local.set $r (i32.wrap_i64 (i64.shr_u (i64.mul (i64.extend_i32_u (local.get $from)) (local.get $perx)) (i64.const 32)))) (local.set $row (i32.mul (local.get $r) (local.get $nx)))
    ;; ice in a cell covers faces of that cell and of the next one along x, along y and along z
    (local.set $l (i32.load8_u offset=0x20000 (local.get $r)))
    (br_if $row (i32.eqz (local.tee $parts (i32.and (i32.or (i32.or (local.get $l) (i32.shl (local.get $l) (i32.const 1))) (i32.or (i32.load8_u offset=0x1ffff (local.get $r)) (i32.load8_u offset=0x20000 (i32.sub (local.get $r) (local.get $ny))))) (i32.const 255)))))
    (local.set $u (i32.wrap_i64 (i64.shr_u (i64.mul (i64.extend_i32_u (local.get $r)) (local.get $pery)) (i64.const 32)))) (local.set $y (f32.add (f32.convert_i32_u (i32.sub (local.get $r) (i32.mul (local.get $u) (local.get $ny)))) (f32.const 0.5))) (local.set $z (f32.add (f32.convert_i32_u (local.get $u)) (f32.const 0.5)))
    (loop $eighth
      (local.set $c (i32.add (local.get $row) (i32.shl (i32.ctz (local.get $parts)) (local.get $part)))) (local.set $e (i32.add (local.get $c) (i32.shl (i32.const 1) (local.get $part)))) (local.set $parts (i32.and (local.get $parts) (i32.sub (local.get $parts) (i32.const 1))))
      (local.set $c (select (local.get $c) (local.get $from) (i32.gt_u (local.get $c) (local.get $from)))) (local.set $e (select (local.get $e) (local.get $to) (i32.lt_u (local.get $e) (local.get $to))))
      (if (i32.lt_u (local.get $c) (local.get $e)) (then
        (local.set $x (f32x4.add (f32x4.convert_i32x4_s (i32x4.splat (i32.sub (local.get $c) (local.get $row)))) (v128.const f32x4 0.5 1.5 2.5 3.5)))
        (loop $block
          (local.set $u (i32.shl (local.get $c) (i32.const 4)))
          (local.set $a (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (v128.load offset=0x0bd5680 (local.get $u)) (v128.load offset=0x0bd5690 (local.get $u))))
          (local.set $b (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (v128.load offset=0x0bd56a0 (local.get $u)) (v128.load offset=0x0bd56b0 (local.get $u))))
          (local.set $h (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b)))
          (if (v128.any_true (local.get $h)) (then
            (local.set $a (f32x4.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b)) (f32x4.sub (local.get $one) (f32x4.pmin (local.get $h) (local.get $one)))))
            (v128.store32_lane offset=0x0bd5688 0 (local.get $u) (local.get $a)) (v128.store32_lane offset=0x0bd5698 1 (local.get $u) (local.get $a)) (v128.store32_lane offset=0x0bd56a8 2 (local.get $u) (local.get $a)) (v128.store32_lane offset=0x0bd56b8 3 (local.get $u) (local.get $a))))
          (local.set $t (i32.shl (local.get $c) (i32.const 2)))
          (local.set $s0 (v128.load offset=0x3398ec0 (local.get $t))) (local.set $s1 (v128.load offset=0x3459000 (local.get $t))) (local.set $s2 (v128.load offset=0x3519140 (local.get $t)))
          (local.set $m0 (f32x4.gt (local.get $s0) (local.get $few))) (local.set $m1 (f32x4.gt (local.get $s1) (local.get $few))) (local.set $m2 (f32x4.gt (local.get $s2) (local.get $few)))
          (if (v128.any_true (v128.or (v128.or (local.get $m0) (local.get $m1)) (local.get $m2))) (then
            (local.set $lc (v128.load32_zero offset=0x0b152c0 (local.get $c))) (local.set $ln (v128.load32_zero offset=0x0b45400 (local.get $c)))
            ;; the faces across x: the piece of the fuller cell of the two, and as much as there is room for
            (local.set $l0 (i32x4.extend_low_i16x8_u (i16x8.extend_low_i8x16_u (v128.bitselect (local.get $lc) (v128.load32_zero offset=0x0b152bf (local.get $c)) (i8x16.ge_u (local.get $ln) (v128.load32_zero offset=0x0b453ff (local.get $c)))))))
            (local.set $g (v128.load offset=0x1655e00 (local.get $t))) (local.set $s0 (f32x4.pmin (local.get $s0) (f32x4.sub (local.get $one) (local.get $g))))
            (local.set $m0 (v128.and (v128.andnot (local.get $m0) (i32x4.eq (local.get $l0) (local.get $none))) (f32x4.gt (local.get $s0) (local.get $none)))) (v128.store offset=0x1655e00 (local.get $t) (f32x4.add (local.get $g) (v128.and (local.get $s0) (local.get $m0))))
            ;; across y
            (local.set $l (i32.sub (local.get $c) (local.get $nx)))
            (local.set $l1 (i32x4.extend_low_i16x8_u (i16x8.extend_low_i8x16_u (v128.bitselect (local.get $lc) (v128.load32_zero offset=0x0b152c0 (local.get $l)) (i8x16.ge_u (local.get $ln) (v128.load32_zero offset=0x0b45400 (local.get $l)))))))
            (local.set $g (v128.load offset=0x1715f40 (local.get $t))) (local.set $s1 (f32x4.pmin (local.get $s1) (f32x4.sub (local.get $one) (local.get $g))))
            (local.set $m1 (v128.and (v128.andnot (local.get $m1) (i32x4.eq (local.get $l1) (local.get $none))) (f32x4.gt (local.get $s1) (local.get $none)))) (v128.store offset=0x1715f40 (local.get $t) (f32x4.add (local.get $g) (v128.and (local.get $s1) (local.get $m1))))
            ;; across z
            (local.set $l (i32.sub (local.get $c) (local.get $sz)))
            (local.set $l2 (i32x4.extend_low_i16x8_u (i16x8.extend_low_i8x16_u (v128.bitselect (local.get $lc) (v128.load32_zero offset=0x0b152c0 (local.get $l)) (i8x16.ge_u (local.get $ln) (v128.load32_zero offset=0x0b45400 (local.get $l)))))))
            (local.set $g (v128.load offset=0x17d6080 (local.get $t))) (local.set $s2 (f32x4.pmin (local.get $s2) (f32x4.sub (local.get $one) (local.get $g))))
            (local.set $m2 (v128.and (v128.andnot (local.get $m2) (i32x4.eq (local.get $l2) (local.get $none))) (f32x4.gt (local.get $s2) (local.get $none)))) (v128.store offset=0x17d6080 (local.get $t) (f32x4.add (local.get $g) (v128.and (local.get $s2) (local.get $m2))))
            (local.set $l (i32.or (i32.or (i32x4.bitmask (local.get $m0)) (i32.shl (i32x4.bitmask (local.get $m1)) (i32.const 4))) (i32.shl (i32x4.bitmask (local.get $m2)) (i32.const 8))))
            (if (local.get $l) (then
              (v128.store (i32.const 0x1e100) (local.get $s0)) (v128.store (i32.const 0x1e110) (local.get $s1)) (v128.store (i32.const 0x1e120) (local.get $s2))
              (v128.store (i32.const 0x1e130) (v128.and (local.get $m0) (local.get $sixteen))) (v128.store (i32.const 0x1e140) (v128.and (local.get $m1) (local.get $sixteen))) (v128.store (i32.const 0x1e150) (v128.and (local.get $m2) (local.get $sixteen)))
              (v128.store (i32.const 0x1e180) (local.get $l0)) (v128.store (i32.const 0x1e190) (local.get $l1)) (v128.store (i32.const 0x1e1a0) (local.get $l2))
              ;; mostly one piece covers them all
              (local.set $name (i32.load offset=0x1e180 (i32.shl (i32.ctz (local.get $l)) (i32.const 2)))) (local.set $g (i32x4.splat (local.get $name)))
              (if (i32.or (v128.any_true (v128.or (v128.or (v128.and (local.get $m0) (i32x4.ne (local.get $l0) (local.get $g))) (v128.and (local.get $m1) (i32x4.ne (local.get $l1) (local.get $g)))) (v128.and (local.get $m2) (i32x4.ne (local.get $l2) (local.get $g))))) (i32.gt_u (i32.load (i32.const 0x40c)) (i32.const 32756)))
                (then (call $solids_each (local.get $c) (i32.const 0) (f32x4.replace_lane 2 (f32x4.replace_lane 1 (f32x4.replace_lane 0 (local.get $none) (f32x4.extract_lane 0 (local.get $x))) (local.get $y)) (local.get $z))))
                (else (local.set $m (call $mover (local.get $name)))
                  (call $solids_cover (local.get $c) (local.get $name) (i32.const 0) (f32x4.sub (local.get $x) (v128.load32_splat (local.get $m))) (f32.sub (local.get $y) (f32.load offset=4 (local.get $m))) (f32.sub (local.get $z) (f32.load offset=8 (local.get $m))))))))))
          (local.set $x (f32x4.add (local.get $x) (v128.const f32x4 4 4 4 4)))
          (br_if $block (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $e))))))
      (br_if $eighth (local.get $parts)))
    (br $row))))

;; call 4: the still world is laid on every row at work, then each thing that is there, by its number, then the ice.
;; With the still world goes a look for ice, so that the last pass asks only where ice lies
(func $c_solids
  (local $q i32) (local $qe i32) (local $c i32) (local $e i32) (local $t i32) (local $u i32) (local $r i32) (local $k i32) (local $ice i32) (local $nx i32) (local $ny i32) (local $nz i32) (local $b i32) (local $m i32) (local $from i32) (local $span i32) (local $flat i32) (local $part i32) (local $bits i32) (local $row i32)
  (local $perx i64) (local $pery i64) (local $open f32) (local $one v128) (local $none v128) (local $v v128)
  (local.set $ice (i32.load (i32.const 0x420))) (local.set $nx (i32.load (i32.const 0x450))) (local.set $ny (i32.load (i32.const 0x454))) (local.set $nz (i32.load (i32.const 0x458))) (local.set $one (v128.const f32x4 1 1 1 1)) (local.set $open (f32.const 1)) (i32.store (i32.const 0x40c) (i32.const 0))
  (local.set $perx (i64.add (i64.div_u (i64.const 0xffffffff) (i64.extend_i32_u (local.get $nx))) (i64.const 1))) (local.set $pery (i64.add (i64.div_u (i64.const 0xffffffff) (i64.extend_i32_u (local.get $ny))) (i64.const 1)))
  (local.set $v (v128.const i32x4 0 -1 0 0)) (v128.store (i32.const 0x1e1b0) (local.get $v))
  (v128.store (i32.const 0x1e1c0) (i32x4.replace_lane 3 (i32x4.replace_lane 1 (local.get $v) (i32.sub (i32.const 0) (local.get $nx))) (i32.const 1))) (v128.store (i32.const 0x1e1d0) (i32x4.replace_lane 3 (i32x4.replace_lane 1 (local.get $v) (i32.sub (i32.const 0) (i32.load (i32.const 0x45c)))) (i32.const 2)))
  ;; a row has eight parts at most: of four cells, of eight or of sixteen
  (local.set $part (i32.add (i32.const 2) (i32.add (i32.gt_u (local.get $nx) (i32.const 32)) (i32.gt_u (local.get $nx) (i32.const 64))))) (i32.store (i32.const 0x1e1e0) (local.get $part)) (local.set $e (i32.mul (local.get $ny) (local.get $nz)))
  (if (local.get $ice) (then (loop $clear (v128.store offset=0x20000 (local.get $c) (local.get $none)) (br_if $clear (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 16))) (local.get $e))))))
  ;; the still world. A cell away from the walls, its middle 2.5 or more from every still solid, has open faces and an open
  ;; middle: there is nothing to look up. Only a half space whose way out is far from a length of one could be nearer to a face
  (local.set $flat (i32.const 1)) (local.set $q (i32.const 0x900)) (local.set $qe (i32.add (local.get $q) (i32.shl (i32.load (i32.const 0x41c)) (i32.const 5))))
  (block $end (loop $solid (br_if $end (i32.ge_u (local.get $q) (local.get $qe)))
    (if (i32.gt_u (i32.load offset=12 (local.get $q)) (i32.const 1)) (then (if (i32.eqz (f32.lt (call $len3 (v128.load offset=16 (local.get $q))) (f32.const 3))) (then (local.set $flat (i32.const 0))))))
    (local.set $q (i32.add (local.get $q) (i32.const 32))) (br $solid)))
  (local.set $q (i32.const 0x44000)) (local.set $qe (i32.add (local.get $q) (i32.shl (i32.load (i32.const 0x404)) (i32.const 3))))
  (block $end (loop $rows (br_if $end (i32.ge_u (local.get $q) (local.get $qe)))
    (local.set $c (i32.load (local.get $q))) (local.set $e (i32.load offset=4 (local.get $q))) (local.set $q (i32.add (local.get $q) (i32.const 8))) (local.set $bits (i32.const 0))
    (local.set $r (i32.wrap_i64 (i64.shr_u (i64.mul (i64.extend_i32_u (local.get $c)) (local.get $perx)) (i64.const 32)))) (local.set $k (i32.wrap_i64 (i64.shr_u (i64.mul (i64.extend_i32_u (local.get $r)) (local.get $pery)) (i64.const 32)))) (local.set $row (i32.mul (local.get $r) (local.get $nx)))
    ;; the row's blocks away from the walls, all but the first and the last
    (local.set $from (i32.add (local.get $row) (i32.const 4)))
    (local.set $span (select (i32.sub (local.get $nx) (i32.const 8)) (i32.const 0) (i32.and (local.get $flat) (i32.and
      (i32.lt_u (i32.sub (i32.sub (local.get $r) (i32.mul (local.get $k) (local.get $ny))) (i32.const 3)) (i32.sub (local.get $ny) (i32.const 6))) (i32.lt_u (i32.sub (local.get $k) (i32.const 3)) (i32.sub (local.get $nz) (i32.const 6)))))))
    (loop $block
      (local.set $t (i32.shl (local.get $c) (i32.const 2))) (local.set $u (i32.shl (local.get $c) (i32.const 4)))
      (if (i32.and (i32.lt_u (i32.sub (local.get $c) (local.get $from)) (local.get $span)) (i32.eqz (i32.load offset=0x0ab5040 (local.get $c))))
        (then
          (if (v128.any_true (v128.or (v128.or (v128.load offset=0x1655e00 (local.get $t)) (v128.load offset=0x1715f40 (local.get $t))) (v128.load offset=0x17d6080 (local.get $t)))) (then
            (v128.store offset=0x1655e00 (local.get $t) (local.get $none)) (v128.store offset=0x1715f40 (local.get $t) (local.get $none)) (v128.store offset=0x17d6080 (local.get $t) (local.get $none))))
          (f32.store offset=0x0bd5688 (local.get $u) (local.get $open)) (f32.store offset=0x0bd5698 (local.get $u) (local.get $open)) (f32.store offset=0x0bd56a8 (local.get $u) (local.get $open)) (f32.store offset=0x0bd56b8 (local.get $u) (local.get $open)))
        (else
          (v128.store offset=0x1655e00 (local.get $t) (v128.load offset=0x2e58600 (local.get $t))) (v128.store offset=0x1715f40 (local.get $t) (v128.load offset=0x2f18740 (local.get $t))) (v128.store offset=0x17d6080 (local.get $t) (v128.load offset=0x2fd8880 (local.get $t)))
          (local.set $v (f32x4.sub (local.get $one) (v128.load offset=0x30989c0 (local.get $t))))
          (v128.store32_lane offset=0x0bd5688 0 (local.get $u) (local.get $v)) (v128.store32_lane offset=0x0bd5698 1 (local.get $u) (local.get $v)) (v128.store32_lane offset=0x0bd56a8 2 (local.get $u) (local.get $v)) (v128.store32_lane offset=0x0bd56b8 3 (local.get $u) (local.get $v))))
      ;; in which part of the row ice lies
      (if (local.get $ice) (then (local.set $bits (i32.or (local.get $bits) (i32.shl
        (i32.ne (i32.or (i32.or (i32.load offset=0x0bd568c (local.get $u)) (i32.load offset=0x0bd569c (local.get $u))) (i32.or (i32.load offset=0x0bd56ac (local.get $u)) (i32.load offset=0x0bd56bc (local.get $u)))) (i32.const 0)) (i32.shr_u (i32.sub (local.get $c) (local.get $row)) (local.get $part)))))))
      (br_if $block (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $e))))
    (if (local.get $ice) (then (i32.store8 offset=0x20000 (local.get $r) (local.get $bits))))
    (br $rows)))
  ;; the things
  (local.set $b (i32.const 1)) (local.set $m (i32.const 0x8180))
  (loop $things
    (if (i32.load offset=224 (local.get $m)) (then (call $solids_thing (local.get $b) (local.get $m))))
    (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $things (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25))))
  (if (local.get $ice) (then (call $solids_ice (local.get $perx) (local.get $pery)))))
