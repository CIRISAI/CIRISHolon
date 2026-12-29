;; Call 3. Every parcel lays its shares on the grid: its speed on the faces around it, its volume and its mass on the middles.
;; The ice of a piece lays shares of its own and votes for its piece. Then each row is given its stretch: from two cells before the
;; first parcel near it to two cells after the last.
;;
;; The parcels go by fours. What four of them need stands in the working room, one number for each of the four:
;;   0x1d000 the four rows' shares, first and next row and both a plane on, for the faces of x and the middles; 0x1d040 the same for
;;   the faces of y, 0x1d080 for those of z
;;   0x1d0c0 the place of the first middle, 0x1d0d0 of the first face of x, 0x1d0e0 of y, 0x1d0f0 of z
;;   0x1d100 what two cells along x get, by pairs, 0x1d120 the same for the faces of x, 0x1d140 volume and mass, by pairs
;;   0x1d160 its stretch, 0x1d170 its row's place among the stretches, 0x1d180 the cell it votes in
;;   0x1d190 and 0x1d1b0 what two cells along x get of a piece's ice; 0x1d1d0 how far on the four rows are, in cells
;; While parcels are laid, the stretches stand as two bytes a row from 0x1e000 on, over what will be rl: the lowest cell h that a
;; parcel begins in, and 256 less the highest, so that the smaller is right for both. 255 and 255 is an empty row; so are the rows
;; before the first, which the rows after them look back at.

;; the stretches of the step before are wiped, four cells at a time, and every row is empty
(func $splat_clear (local $q i32) (local $end i32) (local $c i32) (local $e i32) (local $b i32) (local $z v128)
  (local.set $q (i32.const 0x44000)) (local.set $end (i32.add (local.get $q) (i32.shl (i32.load (i32.const 0x404)) (i32.const 3))))
  (block $none (br_if $none (i32.eq (local.get $q) (local.get $end)))
    (loop $row
      (local.set $c (i32.load (local.get $q))) (local.set $e (i32.load offset=4 (local.get $q)))
      (loop $four
        (local.set $b (i32.shl (local.get $c) (i32.const 3)))
        (v128.store offset=0xed57c0 (local.get $b) (local.get $z)) (v128.store offset=0xed57d0 (local.get $b) (local.get $z))
        (v128.store offset=0x1055900 (local.get $b) (local.get $z)) (v128.store offset=0x1055910 (local.get $b) (local.get $z))
        (v128.store offset=0x11d5a40 (local.get $b) (local.get $z)) (v128.store offset=0x11d5a50 (local.get $b) (local.get $z))
        (local.set $b (i32.shl (local.get $c) (i32.const 4)))
        (v128.store offset=0xbd5680 (local.get $b) (local.get $z)) (v128.store offset=0xbd5690 (local.get $b) (local.get $z)) (v128.store offset=0xbd56a0 (local.get $b) (local.get $z)) (v128.store offset=0xbd56b0 (local.get $b) (local.get $z))
        (local.set $b (i32.shl (local.get $c) (i32.const 2)))
        ;; most fours never held ice: what is empty there need not be written. Where votes stood, a name stands
        (if (v128.any_true (v128.or (v128.or (v128.load offset=0x3398ec0 (local.get $b)) (v128.load offset=0x3459000 (local.get $b))) (v128.or (v128.load offset=0x3519140 (local.get $b)) (v128.load32_zero offset=0xb152c0 (local.get $c))))) (then
          (v128.store offset=0x3398ec0 (local.get $b) (local.get $z)) (v128.store offset=0x3459000 (local.get $b) (local.get $z)) (v128.store offset=0x3519140 (local.get $b) (local.get $z)) (i32.store offset=0xb152c0 (local.get $c) (i32.const 0)) (i32.store offset=0xb45400 (local.get $c) (i32.const 0))))
        (i64.store offset=0xb75540 (i32.shl (local.get $c) (i32.const 1)) (i64.const 0))
        (br_if $four (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $e))))
      (br_if $row (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 8))) (local.get $end)))))
  (local.set $q (i32.const 0x1de00)) (local.set $end (i32.add (i32.const 0x1e020) (i32.shl (i32.mul (i32.load (i32.const 0x454)) (i32.load (i32.const 0x458))) (i32.const 1))))
  (loop $empty (v128.store (local.get $q) (v128.const i64x2 -1 -1)) (br_if $empty (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 16))) (local.get $end)))))

;; one parcel of four that are not alike: number $i, and $j is four times its place among the four
(func $splat_one (param $i i32) (param $j i32)
  (local $kind i32) (local $hard i32) (local $r i32) (local $d i32) (local $m i32) (local $c i32) (local $cu i32) (local $cv i32) (local $cw i32) (local $l i32) (local $k f32) (local $a f32) (local $v0 f32)
  (local $f v128) (local $au v128) (local $av v128) (local $aw v128) (local $w v128) (local $q v128) (local $t v128)
  (local.set $c (i32.load offset=0x1d170 (local.get $j))) (v128.store16_lane 0 (local.get $c) (i8x16.min_u (v128.load16_splat (local.get $c)) (v128.load32_zero offset=0x1d160 (local.get $j))))
  (local.set $kind (i32.load8_u offset=0x5d4500 (local.get $i))) (local.set $a (f32.load offset=0x21400c (i32.shl (local.get $i) (i32.const 4)))) (local.set $v0 (f32.load (i32.const 0x46c)))
  (local.set $hard (i32.and (i32.eq (local.get $kind) (i32.const 2)) (i32.ne (i32.load8_u offset=0x5ec640 (local.get $i)) (i32.const 0))))
  (local.set $c (i32.load offset=0x1d0c0 (local.get $j))) (local.set $cu (i32.load offset=0x1d0d0 (local.get $j))) (local.set $cv (i32.load offset=0x1d0e0 (local.get $j))) (local.set $cw (i32.load offset=0x1d0f0 (local.get $j)))
  (local.set $f (v128.load64_splat offset=0x1d100 (i32.shl (local.get $j) (i32.const 1)))) (local.set $t (v128.load64_splat offset=0x1d120 (i32.shl (local.get $j) (i32.const 1))))
  (if (local.get $hard)
    (then
      (local.set $av (f32x4.mul (local.get $f) (f32x4.splat (local.get $v0)))) (local.set $au (f32x4.mul (local.get $t) (f32x4.splat (local.get $v0))))
      ;; the faces of ice have four bytes a cell
      (local.set $cu (i32.add (i32.shr_u (local.get $cu) (i32.const 1)) (i32.const 0x2c2e2e0))) (local.set $cv (i32.add (i32.shr_u (local.get $cv) (i32.const 1)) (i32.const 0x2c2e380))) (local.set $cw (i32.add (i32.shr_u (local.get $cw) (i32.const 1)) (i32.const 0x2c2e420)))
      (loop $row
        (local.set $d (i32.load offset=0x1d1d0 (local.get $r))) (local.set $m (i32.add (local.get $j) (i32.shl (local.get $r) (i32.const 2)))) (local.set $w (v128.load32_splat offset=0x1d000 (local.get $m)))
        (local.set $l (i32.add (local.get $cu) (i32.shl (local.get $d) (i32.const 2)))) (v128.store64_lane 0 (local.get $l) (f32x4.add (v128.load64_zero (local.get $l)) (f32x4.mul (local.get $au) (local.get $w))))
        (local.set $l (i32.add (local.get $cv) (i32.shl (local.get $d) (i32.const 2)))) (v128.store64_lane 0 (local.get $l) (f32x4.add (v128.load64_zero (local.get $l)) (f32x4.mul (local.get $av) (v128.load32_splat offset=0x1d040 (local.get $m)))))
        (local.set $l (i32.add (local.get $cw) (i32.shl (local.get $d) (i32.const 2)))) (v128.store64_lane 0 (local.get $l) (f32x4.add (v128.load64_zero (local.get $l)) (f32x4.mul (local.get $av) (v128.load32_splat offset=0x1d080 (local.get $m)))))
        (local.set $l (i32.add (local.get $c) (i32.shl (local.get $d) (i32.const 4)))) (local.set $t (f32x4.mul (local.get $av) (local.get $w)))
        (f32.store offset=12 (local.get $l) (f32.add (f32.load offset=12 (local.get $l)) (f32x4.extract_lane 0 (local.get $t)))) (f32.store offset=28 (local.get $l) (f32.add (f32.load offset=28 (local.get $l)) (f32x4.extract_lane 1 (local.get $t))))
        (br_if $row (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 4))) (i32.const 16))))
      (call $splat_vote (i32.load8_u offset=0x5ec640 (local.get $i)) (i32.load offset=0x1d180 (local.get $j))))
    (else
      (if (i32.eq (local.get $kind) (i32.const 3))
        ;; steam goes with the flow and adds no speed; with no air in it it adds nothing
        (then (if (f32.le (local.get $a) (f32.const 0)) (then (return)))
          (local.set $q (f32x4.replace_lane 1 (f32x4.splat (f32.mul (local.get $v0) (local.get $a))) (f32.mul (local.get $v0) (f32.const 0.02)))))
        (else
          (local.set $q (v128.load offset=0x394140 (i32.shl (local.get $i) (i32.const 4))))
          (local.set $au (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (f32x4.mul (local.get $t) (i32x4.splat (i32x4.extract_lane 0 (local.get $q)))) (local.get $t)))
          (local.set $av (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (f32x4.mul (local.get $f) (i32x4.splat (i32x4.extract_lane 1 (local.get $q)))) (local.get $f)))
          (local.set $aw (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (f32x4.mul (local.get $f) (i32x4.splat (i32x4.extract_lane 2 (local.get $q)))) (local.get $f)))
          ;; loose ice takes the room of ice; water, that of its air and its warmth besides its own
          (local.set $k (f32.sub (f32.mul (f32.convert_i32_s (i32x4.extract_lane 0 (i32x4.min_s (i32x4.max_s (v128.load32_zero offset=0x514280 (i32.shl (local.get $i) (i32.const 2))) (v128.const i32x4 0 0 0 0)) (v128.load32_zero (i32.const 0x488))))) (f32.load (i32.const 0x478))) (f32.const 4)))
          (local.set $q (f32x4.replace_lane 1 (f32x4.splat (f32.mul (local.get $v0) (if (result f32) (i32.eq (local.get $kind) (i32.const 2)) (then (f32.load (i32.const 0x4f0)))
            (else (f32.add (f32.add (f32.const 1) (local.get $a)) (f32.mul (f32.mul (f32.load (i32.const 0x51c)) (local.get $k)) (local.get $k))))))) (local.get $v0)))))
      (local.set $q (i8x16.shuffle 0 1 2 3 4 5 6 7 0 1 2 3 4 5 6 7 (local.get $q) (local.get $q))) (local.set $f (i8x16.shuffle 0 1 2 3 0 1 2 3 4 5 6 7 4 5 6 7 (local.get $f) (local.get $f)))
      (loop $row
        (local.set $d (i32.load offset=0x1d1d0 (local.get $r))) (local.set $m (i32.add (local.get $j) (i32.shl (local.get $r) (i32.const 2)))) (local.set $w (v128.load32_splat offset=0x1d000 (local.get $m)))
        (if (i32.ne (local.get $kind) (i32.const 3)) (then
          (local.set $l (i32.add (local.get $cu) (i32.shl (local.get $d) (i32.const 3)))) (v128.store (local.get $l) (f32x4.add (v128.load (local.get $l)) (f32x4.mul (local.get $au) (local.get $w))))
          (local.set $l (i32.add (local.get $cv) (i32.shl (local.get $d) (i32.const 3)))) (v128.store (local.get $l) (f32x4.add (v128.load (local.get $l)) (f32x4.mul (local.get $av) (v128.load32_splat offset=0x1d040 (local.get $m)))))
          (local.set $l (i32.add (local.get $cw) (i32.shl (local.get $d) (i32.const 3)))) (v128.store (local.get $l) (f32x4.add (v128.load (local.get $l)) (f32x4.mul (local.get $aw) (v128.load32_splat offset=0x1d080 (local.get $m)))))))
        (local.set $l (i32.add (local.get $c) (i32.shl (local.get $d) (i32.const 4))))
        (local.set $t (f32x4.add (v128.load64_lane offset=16 1 (local.get $l) (v128.load64_zero (local.get $l))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w)) (local.get $q)))) (v128.store64_lane 0 (local.get $l) (local.get $t)) (v128.store64_lane offset=16 1 (local.get $l) (local.get $t))
        (br_if $row (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 4))) (i32.const 16)))))))

;; a parcel of a piece votes in its cell: the name with most votes stays, one of another name takes a vote away
(func $splat_vote (param $l i32) (param $c i32) (local $m i32)
  (if (local.tee $m (i32.load8_u offset=0xb45400 (local.get $c)))
    (then (if (i32.eq (i32.load8_u offset=0xb152c0 (local.get $c)) (local.get $l))
      (then (i32.store8 offset=0xb45400 (local.get $c) (i32.add (local.get $m) (i32.lt_u (local.get $m) (i32.const 255)))))
      (else (i32.store8 offset=0xb45400 (local.get $c) (i32.sub (local.get $m) (i32.const 1))))))
    (else (i32.store8 offset=0xb152c0 (local.get $c) (local.get $l)) (i32.store8 offset=0xb45400 (local.get $c) (i32.const 1)))))

;; a parcel's stretch counts for four rows: its own, the next, and both a plane on. So a row takes the smallest of four, and the
;; pairs part into rl and rr, which is two past the highest h. From the last sixteen rows down, for rl lies over the pairs
(func $splat_spread (local $w i32) (local $a i32) (local $b i32) (local $lo v128) (local $hi v128) (local $low v128) (local $l v128)
  (local.set $low (v128.const i32x4 0xff00ff 0xff00ff 0xff00ff 0xff00ff))
  (local.set $w (i32.and (i32.sub (i32.mul (i32.load (i32.const 0x454)) (i32.load (i32.const 0x458))) (i32.const 1)) (i32.const -16)))
  (local.set $a (i32.add (i32.const 0x1e000) (i32.shl (local.get $w) (i32.const 1)))) (local.set $b (i32.sub (local.get $a) (i32.shl (i32.load (i32.const 0x454)) (i32.const 1))))
  (loop $sixteen
    (local.set $lo (i8x16.min_u (i8x16.min_u (v128.load (local.get $a)) (v128.load (i32.sub (local.get $a) (i32.const 2)))) (i8x16.min_u (v128.load (local.get $b)) (v128.load (i32.sub (local.get $b) (i32.const 2))))))
    (local.set $hi (i8x16.min_u (i8x16.min_u (v128.load offset=16 (local.get $a)) (v128.load offset=14 (local.get $a))) (i8x16.min_u (v128.load offset=16 (local.get $b)) (v128.load offset=14 (local.get $b)))))
    (v128.store offset=0x24000 (local.get $w) (local.tee $l (i8x16.narrow_i16x8_u (v128.and (local.get $lo) (local.get $low)) (v128.and (local.get $hi) (local.get $low)))))
    (v128.store offset=0x28000 (local.get $w) (v128.andnot (i8x16.sub (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2) (i8x16.narrow_i16x8_u (i16x8.shr_u (local.get $lo) (i32.const 8)) (i16x8.shr_u (local.get $hi) (i32.const 8)))) (i8x16.eq (local.get $l) (v128.const i64x2 -1 -1))))
    (local.set $a (i32.sub (local.get $a) (i32.const 32))) (local.set $b (i32.sub (local.get $b) (i32.const 32)))
    (br_if $sixteen (i32.ge_s (local.tee $w (i32.sub (local.get $w) (i32.const 16))) (i32.const 0)))))

;; the rows' stretches, sixteen rows at a time, and the list of the rows that have one now or had one a step ago
(func $splat_rows (local $nx i32) (local $ny i32) (local $nz i32) (local $k i32) (local $j i32) (local $w i32) (local $row i32) (local $out i32) (local $bits i32) (local $a i32)
  (local $p0 i32) (local $p1 i32) (local $p3 i32) (local $p4 i32) (local $l v128) (local $r v128) (local $m v128) (local $wide v128) (local $full v128) (local $zero v128)
  (local.set $nx (i32.load (i32.const 0x450))) (local.set $ny (i32.load (i32.const 0x454))) (local.set $nz (i32.load (i32.const 0x458))) (local.set $wide (i8x16.splat (local.get $nx))) (local.set $full (v128.const i64x2 -1 -1))
  ;; the step before's are kept, and this step's start empty
  (loop $keep
    (v128.store offset=0x34000 (local.get $w) (v128.load offset=0x2c000 (local.get $w))) (v128.store offset=0x38000 (local.get $w) (v128.load offset=0x30000 (local.get $w)))
    (v128.store offset=0x2c000 (local.get $w) (local.get $full)) (v128.store offset=0x30000 (local.get $w) (local.get $zero))
    (br_if $keep (i32.lt_u (local.tee $w (i32.add (local.get $w) (i32.const 16))) (i32.mul (local.get $ny) (local.get $nz)))))
  ;; at 0x1e200 which rows of a plane may have a stretch: all but the first and the last
  (loop $inner (v128.store offset=0x1e200 (local.get $j) (local.get $full)) (br_if $inner (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $ny))))
  (i32.store8 (i32.const 0x1e200) (i32.const 0)) (v128.store offset=0x1e1ff (local.get $ny) (local.get $zero))
  (local.set $out (i32.const 0x44000)) (local.set $k (i32.const 1))
  (loop $plane
    ;; two planes either way, but none past the first and the last: at 0x1e010 where they begin, at 0x1e110 where they end
    (local.set $row (i32.mul (local.get $k) (local.get $ny))) (local.set $p1 (i32.sub (local.get $row) (local.get $ny))) (local.set $p3 (i32.add (local.get $row) (local.get $ny)))
    (local.set $p0 (select (local.get $p1) (i32.sub (local.get $p1) (local.get $ny)) (i32.eq (local.get $k) (i32.const 1)))) (local.set $p4 (select (local.get $p3) (i32.add (local.get $p3) (local.get $ny)) (i32.eq (local.get $k) (i32.sub (local.get $nz) (i32.const 2)))))
    (local.set $j (i32.const 0))
    (loop $across
      (v128.store offset=0x1e010 (local.get $j) (i8x16.min_u (i8x16.min_u (i8x16.min_u (v128.load offset=0x24000 (i32.add (local.get $p0) (local.get $j))) (v128.load offset=0x24000 (i32.add (local.get $p1) (local.get $j)))) (i8x16.min_u (v128.load offset=0x24000 (i32.add (local.get $row) (local.get $j))) (v128.load offset=0x24000 (i32.add (local.get $p3) (local.get $j))))) (v128.load offset=0x24000 (i32.add (local.get $p4) (local.get $j)))))
      (v128.store offset=0x1e110 (local.get $j) (i8x16.max_u (i8x16.max_u (i8x16.max_u (v128.load offset=0x28000 (i32.add (local.get $p0) (local.get $j))) (v128.load offset=0x28000 (i32.add (local.get $p1) (local.get $j)))) (i8x16.max_u (v128.load offset=0x28000 (i32.add (local.get $row) (local.get $j))) (v128.load offset=0x28000 (i32.add (local.get $p3) (local.get $j))))) (v128.load offset=0x28000 (i32.add (local.get $p4) (local.get $j)))))
      (br_if $across (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $ny))))
    (v128.store (i32.const 0x1e000) (local.get $full)) (v128.store offset=0x1e010 (local.get $ny) (local.get $full)) (v128.store (i32.const 0x1e100) (local.get $zero)) (v128.store offset=0x1e110 (local.get $ny) (local.get $zero))
    (local.set $j (i32.const 0))
    (loop $along
      ;; and two rows either way
      (local.set $l (i8x16.min_u (i8x16.min_u (i8x16.min_u (v128.load offset=0x1e00e (local.get $j)) (v128.load offset=0x1e00f (local.get $j))) (i8x16.min_u (v128.load offset=0x1e010 (local.get $j)) (v128.load offset=0x1e011 (local.get $j)))) (v128.load offset=0x1e012 (local.get $j))))
      (local.set $r (i8x16.max_u (i8x16.max_u (i8x16.max_u (v128.load offset=0x1e10e (local.get $j)) (v128.load offset=0x1e10f (local.get $j))) (i8x16.max_u (v128.load offset=0x1e110 (local.get $j)) (v128.load offset=0x1e111 (local.get $j)))) (v128.load offset=0x1e112 (local.get $j))))
      ;; two cells more at each end, and out to whole fours; no stretch where nothing is near, and none in the margin
      (local.set $m (v128.andnot (v128.load offset=0x1e200 (local.get $j)) (i8x16.eq (local.get $r) (local.get $zero))))
      (local.set $l (v128.or (v128.and (i8x16.sub_sat_u (local.get $l) (i8x16.splat (i32.const 2))) (i8x16.splat (i32.const 0xfc))) (v128.not (local.get $m))))
      (local.set $r (v128.and (i8x16.min_u (v128.and (i8x16.add (local.get $r) (i8x16.splat (i32.const 5))) (i8x16.splat (i32.const 0xfc))) (local.get $wide)) (local.get $m)))
      (local.set $w (i32.add (local.get $row) (local.get $j)))
      (v128.store offset=0x2c000 (local.get $w) (local.get $l)) (v128.store offset=0x30000 (local.get $w) (local.get $r))
      (local.set $l (i8x16.min_u (local.get $l) (v128.load offset=0x34000 (local.get $w)))) (local.set $r (i8x16.max_u (local.get $r) (v128.load offset=0x38000 (local.get $w))))
      (v128.store offset=0x34000 (local.get $w) (local.get $l)) (v128.store offset=0x38000 (local.get $w) (local.get $r))
      ;; of the sixteen only those of this plane go on the list
      (local.set $bits (i32.and (i32.xor (i8x16.bitmask (i8x16.eq (local.get $r) (local.get $zero))) (i32.const 0xffff)) (i8x16.bitmask (v128.load offset=0x1e200 (local.get $j)))))
      (if (local.get $bits) (then (loop $list
        (local.set $w (i32.add (i32.add (local.get $row) (local.get $j)) (i32.ctz (local.get $bits)))) (local.set $a (i32.mul (local.get $nx) (local.get $w)))
        (i32.store (local.get $out) (i32.add (local.get $a) (i32.load8_u offset=0x34000 (local.get $w)))) (i32.store offset=4 (local.get $out) (i32.add (local.get $a) (i32.load8_u offset=0x38000 (local.get $w))))
        (local.set $out (i32.add (local.get $out) (i32.const 8))) (br_if $list (local.tee $bits (i32.and (local.get $bits) (i32.sub (local.get $bits) (i32.const 1))))))))
      (br_if $along (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $ny))))
    (br_if $plane (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.sub (local.get $nz) (i32.const 1)))))
  (i32.store (i32.const 0x404) (i32.shr_u (i32.sub (local.get $out) (i32.const 0x44000)) (i32.const 3))))

(func $c_splat
  (local $i i32) (local $n i32) (local $p i32) (local $j i32) (local $kinds i32) (local $c i32) (local $c1 i32) (local $c2 i32) (local $c3 i32) (local $l i32) (local $m i32)
  (local $nx4 i32) (local $nx8 i32) (local $nx16 i32) (local $sz4 i32) (local $sz8 i32) (local $sz16 i32)
  (local $x v128) (local $y v128) (local $z v128) (local $hx v128) (local $hy v128) (local $hz v128) (local $ix v128) (local $iy v128) (local $iz v128)
  (local $fx v128) (local $fy v128) (local $fz v128) (local $gx v128) (local $gy v128) (local $gz v128) (local $e v128) (local $d v128) (local $k v128)
  (local $t0 v128) (local $t1 v128) (local $t2 v128) (local $t3 v128) (local $w0 v128) (local $w1 v128) (local $w2 v128) (local $w3 v128) (local $v v128) (local $f v128) (local $s v128) (local $q v128)
  (local $one v128) (local $half v128) (local $v0 v128) (local $icw v128) (local $hb v128) (local $swell v128) (local $nxf v128) (local $nyf v128) (local $szf v128)
  (call $splat_clear)
  (local.set $n (i32.load (i32.const 0x400)))
  (local.set $c (i32.load (i32.const 0x450))) (local.set $nx4 (i32.rotl (local.get $c) (i32.const 2))) (local.set $nx8 (i32.rotl (local.get $c) (i32.const 3))) (local.set $nx16 (i32.rotl (local.get $c) (i32.const 4)))
  (local.set $m (i32.load (i32.const 0x45c))) (local.set $sz4 (i32.rotl (local.get $m) (i32.const 2))) (local.set $sz8 (i32.rotl (local.get $m) (i32.const 3))) (local.set $sz16 (i32.rotl (local.get $m) (i32.const 4)))
  (i32.store (i32.const 0x1d1d0) (i32.const 0)) (i32.store (i32.const 0x1d1d4) (local.get $c)) (i32.store (i32.const 0x1d1d8) (local.get $m)) (i32.store (i32.const 0x1d1dc) (i32.add (local.get $c) (local.get $m)))
  (local.set $v0 (v128.load32_splat (i32.const 0x46c))) (local.set $icw (v128.load32_splat (i32.const 0x478))) (local.set $hb (v128.load32_splat (i32.const 0x488))) (local.set $swell (v128.load32_splat (i32.const 0x51c)))
  (local.set $nxf (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x450)))) (local.set $nyf (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x454)))) (local.set $szf (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x45c))))
  (local.set $one (v128.const f32x4 1 1 1 1)) (local.set $half (v128.const f32x4 0.5 0.5 0.5 0.5))
  (if (local.get $n) (then (loop $four
    ;; four parcels, by x, y and z
    (local.set $t0 (v128.load offset=0x214000 (local.get $p))) (local.set $t1 (v128.load offset=0x214010 (local.get $p))) (local.set $t2 (v128.load offset=0x214020 (local.get $p))) (local.set $t3 (v128.load offset=0x214030 (local.get $p)))
    (local.set $x (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $t0) (local.get $t1))) (local.set $y (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $t2) (local.get $t3)))
    (local.set $z (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $t0) (local.get $t1))) (local.set $k (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $t2) (local.get $t3)))
    (local.set $kinds (i32.load offset=0x5d4500 (local.get $i)))
    (if (i32.eq (local.get $kinds) (i32.const 0x01010101)) (then
      ;; the volume of water: one, its air, and what its warmth swells it by
      (local.set $t0 (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $z) (local.get $k)))
      (local.set $t1 (f32x4.sub (f32x4.mul (f32x4.convert_i32x4_s (i32x4.min_s (i32x4.max_s (v128.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2))) (v128.const i32x4 0 0 0 0)) (local.get $hb))) (local.get $icw)) (v128.const f32x4 4 4 4 4)))
      (local.set $q (f32x4.mul (local.get $v0) (f32x4.add (f32x4.add (local.get $one) (local.get $t0)) (f32x4.mul (f32x4.mul (local.get $swell) (local.get $t1)) (local.get $t1)))))
      (v128.store (i32.const 0x1d140) (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $q) (local.get $v0))) (v128.store (i32.const 0x1d150) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $q) (local.get $v0)))))
    (local.set $z (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $z) (local.get $k)))
    (local.set $k (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))) (local.set $x (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))) (local.set $y (local.get $k))
    ;; along x: the cell and how far in, from middles (h, f) and from faces (i, e), and what two cells get
    (local.set $fx (f32x4.sub (local.get $x) (local.get $half))) (local.set $hx (f32x4.floor (local.get $fx))) (local.set $fx (f32x4.sub (local.get $fx) (local.get $hx))) (local.set $gx (f32x4.sub (local.get $one) (local.get $fx)))
    (v128.store (i32.const 0x1d100) (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $gx) (local.get $fx))) (v128.store (i32.const 0x1d110) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $gx) (local.get $fx)))
    (local.set $ix (f32x4.floor (local.get $x))) (local.set $e (f32x4.sub (local.get $x) (local.get $ix))) (local.set $d (f32x4.sub (local.get $one) (local.get $e))) (local.set $ix (f32x4.sub (local.get $ix) (local.get $hx)))
    (v128.store (i32.const 0x1d120) (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $d) (local.get $e))) (v128.store (i32.const 0x1d130) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $d) (local.get $e)))
    ;; its stretch, h and 256 - h as two bytes, out of the bits of h + 2^20, where h stands eight times over
    (local.set $t0 (f32x4.add (local.get $hx) (v128.const f32x4 0x1p20 0x1p20 0x1p20 0x1p20))) (local.set $k (i32x4.shr_u (local.get $t0) (i32.const 3))) (v128.store (i32.const 0x1d160) (i32x4.sub (local.get $k) (i32x4.shl (local.get $k) (i32.const 8))))
    ;; the four rows' shares
    (local.set $fy (f32x4.sub (local.get $y) (local.get $half))) (local.set $hy (f32x4.floor (local.get $fy))) (local.set $fy (f32x4.sub (local.get $fy) (local.get $hy))) (local.set $gy (f32x4.sub (local.get $one) (local.get $fy)))
    (local.set $fz (f32x4.sub (local.get $z) (local.get $half))) (local.set $hz (f32x4.floor (local.get $fz))) (local.set $fz (f32x4.sub (local.get $fz) (local.get $hz))) (local.set $gz (f32x4.sub (local.get $one) (local.get $fz)))
    (v128.store (i32.const 0x1d000) (f32x4.mul (local.get $gy) (local.get $gz))) (v128.store (i32.const 0x1d010) (f32x4.mul (local.get $fy) (local.get $gz))) (v128.store (i32.const 0x1d020) (f32x4.mul (local.get $gy) (local.get $fz))) (v128.store (i32.const 0x1d030) (f32x4.mul (local.get $fy) (local.get $fz)))
    (local.set $iy (f32x4.floor (local.get $y))) (local.set $e (f32x4.sub (local.get $y) (local.get $iy))) (local.set $d (f32x4.sub (local.get $one) (local.get $e)))
    (v128.store (i32.const 0x1d040) (f32x4.mul (local.get $d) (local.get $gz))) (v128.store (i32.const 0x1d050) (f32x4.mul (local.get $e) (local.get $gz))) (v128.store (i32.const 0x1d060) (f32x4.mul (local.get $d) (local.get $fz))) (v128.store (i32.const 0x1d070) (f32x4.mul (local.get $e) (local.get $fz)))
    (local.set $iz (f32x4.floor (local.get $z))) (local.set $e (f32x4.sub (local.get $z) (local.get $iz))) (local.set $d (f32x4.sub (local.get $one) (local.get $e)))
    (v128.store (i32.const 0x1d080) (f32x4.mul (local.get $gy) (local.get $d))) (v128.store (i32.const 0x1d090) (f32x4.mul (local.get $fy) (local.get $d))) (v128.store (i32.const 0x1d0a0) (f32x4.mul (local.get $gy) (local.get $e))) (v128.store (i32.const 0x1d0b0) (f32x4.mul (local.get $fy) (local.get $e)))
    ;; its row's place among the stretches, two bytes a row from 0x1e000
    (v128.store (i32.const 0x1d170) (i32x4.add (f32x4.add (f32x4.add (local.get $hy) (f32x4.mul (local.get $hz) (local.get $nyf))) (v128.const f32x4 0x1p22 0x1p22 0x1p22 0x1p22)) (v128.const i32x4 0xb581e000 0xb581e000 0xb581e000 0xb581e000)))
    ;; the places of the first middle and of the first faces. A cell's number added to 2^20 stands eight times over in the last bits
    ;; of the sum (added to 2^22, twice), so with an array's address, less the bits of 2^20, it is a place in it at eight bytes a cell
    (local.set $t1 (f32x4.add (local.get $t0) (f32x4.mul (local.get $hy) (local.get $nxf)))) (local.set $t2 (f32x4.mul (local.get $hz) (local.get $szf))) (local.set $t3 (f32x4.add (local.get $t1) (local.get $t2)))
    (v128.store (i32.const 0x1d0c0) (i32x4.add (i32x4.shl (local.get $t3) (i32.const 1)) (v128.const i32x4 0x6dbd5680 0x6dbd5680 0x6dbd5680 0x6dbd5680)))
    (v128.store (i32.const 0x1d0d0) (i32x4.add (f32x4.add (local.get $t3) (local.get $ix)) (v128.const i32x4 0xb76d57c0 0xb76d57c0 0xb76d57c0 0xb76d57c0)))
    (v128.store (i32.const 0x1d0e0) (i32x4.add (f32x4.add (f32x4.add (local.get $t0) (local.get $t2)) (f32x4.mul (local.get $iy) (local.get $nxf))) (v128.const i32x4 0xb7855900 0xb7855900 0xb7855900 0xb7855900)))
    (v128.store (i32.const 0x1d0f0) (i32x4.add (f32x4.add (local.get $t1) (f32x4.mul (local.get $iz) (local.get $szf))) (v128.const i32x4 0xb79d5a40 0xb79d5a40 0xb79d5a40 0xb79d5a40)))
    (block $laid
      (block $mixed
        (br_if $mixed (i32.gt_u (i32.add (local.get $i) (i32.const 4)) (local.get $n)))
        (if (i32.eq (local.get $kinds) (i32.const 0x01010101)) (then
          ;; four of water, one after the other, all in the same words: its stretch; the faces of z, of y, of x, four rows each; the middles
            ;; the first
            (local.set $c (i32.load (i32.const 0x1d170))) (v128.store16_lane 0 (local.get $c) (i8x16.min_u (v128.load16_splat (local.get $c)) (v128.load32_zero (i32.const 0x1d160))))
            (local.set $v (v128.load offset=0x394140 (local.get $p))) (local.set $f (v128.load64_splat (i32.const 0x1d100))) (local.set $t0 (f32x4.mul (local.get $f) (i8x16.shuffle 4 5 6 7 4 5 6 7 8 9 10 11 8 9 10 11 (local.get $v) (local.get $v))))
            (local.set $s (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $t0) (local.get $f))) (local.set $c (i32.load (i32.const 0x1d0f0))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d080))))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d090)))))
            (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d0a0))))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d0b0)))))
            (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $t0) (local.get $f))) (local.set $c (i32.load (i32.const 0x1d0e0))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d040))))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d050)))))
            (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d060))))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d070)))))
            (local.set $t1 (v128.load64_splat (i32.const 0x1d120))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (f32x4.mul (local.get $t1) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $v) (local.get $v))) (local.get $t1))) (local.set $c (i32.load (i32.const 0x1d0d0))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (local.set $w0 (v128.load32_splat (i32.const 0x1d000))) (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (local.get $w0)))) (local.set $w1 (v128.load32_splat (i32.const 0x1d010))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (local.get $w1))))
            (local.set $w2 (v128.load32_splat (i32.const 0x1d020))) (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (local.get $w2)))) (local.set $w3 (v128.load32_splat (i32.const 0x1d030))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (local.get $w3))))
            (local.set $f (i8x16.shuffle 0 1 2 3 0 1 2 3 4 5 6 7 4 5 6 7 (local.get $f) (local.get $f))) (local.set $q (v128.load64_splat (i32.const 0x1d140))) (local.set $c (i32.load (i32.const 0x1d0c0))) (local.set $c1 (i32.add (local.get $c) (local.get $nx16))) (local.set $c2 (i32.add (local.get $c) (local.get $sz16))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz16)))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c) (v128.load64_zero (local.get $c))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w0)) (local.get $q)))) (v128.store64_lane 0 (local.get $c) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c1) (v128.load64_zero (local.get $c1))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w1)) (local.get $q)))) (v128.store64_lane 0 (local.get $c1) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c1) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c2) (v128.load64_zero (local.get $c2))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w2)) (local.get $q)))) (v128.store64_lane 0 (local.get $c2) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c2) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c3) (v128.load64_zero (local.get $c3))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w3)) (local.get $q)))) (v128.store64_lane 0 (local.get $c3) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c3) (local.get $t0))
            ;; the second
            (local.set $c (i32.load (i32.const 0x1d174))) (v128.store16_lane 0 (local.get $c) (i8x16.min_u (v128.load16_splat (local.get $c)) (v128.load32_zero (i32.const 0x1d164))))
            (local.set $v (v128.load offset=0x394150 (local.get $p))) (local.set $f (v128.load64_splat (i32.const 0x1d108))) (local.set $t0 (f32x4.mul (local.get $f) (i8x16.shuffle 4 5 6 7 4 5 6 7 8 9 10 11 8 9 10 11 (local.get $v) (local.get $v))))
            (local.set $s (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $t0) (local.get $f))) (local.set $c (i32.load (i32.const 0x1d0f4))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d084))))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d094)))))
            (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d0a4))))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d0b4)))))
            (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $t0) (local.get $f))) (local.set $c (i32.load (i32.const 0x1d0e4))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d044))))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d054)))))
            (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d064))))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d074)))))
            (local.set $t1 (v128.load64_splat (i32.const 0x1d128))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (f32x4.mul (local.get $t1) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $v) (local.get $v))) (local.get $t1))) (local.set $c (i32.load (i32.const 0x1d0d4))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (local.set $w0 (v128.load32_splat (i32.const 0x1d004))) (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (local.get $w0)))) (local.set $w1 (v128.load32_splat (i32.const 0x1d014))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (local.get $w1))))
            (local.set $w2 (v128.load32_splat (i32.const 0x1d024))) (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (local.get $w2)))) (local.set $w3 (v128.load32_splat (i32.const 0x1d034))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (local.get $w3))))
            (local.set $f (i8x16.shuffle 0 1 2 3 0 1 2 3 4 5 6 7 4 5 6 7 (local.get $f) (local.get $f))) (local.set $q (v128.load64_splat (i32.const 0x1d148))) (local.set $c (i32.load (i32.const 0x1d0c4))) (local.set $c1 (i32.add (local.get $c) (local.get $nx16))) (local.set $c2 (i32.add (local.get $c) (local.get $sz16))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz16)))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c) (v128.load64_zero (local.get $c))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w0)) (local.get $q)))) (v128.store64_lane 0 (local.get $c) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c1) (v128.load64_zero (local.get $c1))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w1)) (local.get $q)))) (v128.store64_lane 0 (local.get $c1) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c1) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c2) (v128.load64_zero (local.get $c2))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w2)) (local.get $q)))) (v128.store64_lane 0 (local.get $c2) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c2) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c3) (v128.load64_zero (local.get $c3))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w3)) (local.get $q)))) (v128.store64_lane 0 (local.get $c3) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c3) (local.get $t0))
            ;; the third
            (local.set $c (i32.load (i32.const 0x1d178))) (v128.store16_lane 0 (local.get $c) (i8x16.min_u (v128.load16_splat (local.get $c)) (v128.load32_zero (i32.const 0x1d168))))
            (local.set $v (v128.load offset=0x394160 (local.get $p))) (local.set $f (v128.load64_splat (i32.const 0x1d110))) (local.set $t0 (f32x4.mul (local.get $f) (i8x16.shuffle 4 5 6 7 4 5 6 7 8 9 10 11 8 9 10 11 (local.get $v) (local.get $v))))
            (local.set $s (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $t0) (local.get $f))) (local.set $c (i32.load (i32.const 0x1d0f8))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d088))))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d098)))))
            (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d0a8))))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d0b8)))))
            (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $t0) (local.get $f))) (local.set $c (i32.load (i32.const 0x1d0e8))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d048))))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d058)))))
            (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d068))))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d078)))))
            (local.set $t1 (v128.load64_splat (i32.const 0x1d130))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (f32x4.mul (local.get $t1) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $v) (local.get $v))) (local.get $t1))) (local.set $c (i32.load (i32.const 0x1d0d8))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (local.set $w0 (v128.load32_splat (i32.const 0x1d008))) (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (local.get $w0)))) (local.set $w1 (v128.load32_splat (i32.const 0x1d018))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (local.get $w1))))
            (local.set $w2 (v128.load32_splat (i32.const 0x1d028))) (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (local.get $w2)))) (local.set $w3 (v128.load32_splat (i32.const 0x1d038))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (local.get $w3))))
            (local.set $f (i8x16.shuffle 0 1 2 3 0 1 2 3 4 5 6 7 4 5 6 7 (local.get $f) (local.get $f))) (local.set $q (v128.load64_splat (i32.const 0x1d150))) (local.set $c (i32.load (i32.const 0x1d0c8))) (local.set $c1 (i32.add (local.get $c) (local.get $nx16))) (local.set $c2 (i32.add (local.get $c) (local.get $sz16))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz16)))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c) (v128.load64_zero (local.get $c))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w0)) (local.get $q)))) (v128.store64_lane 0 (local.get $c) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c1) (v128.load64_zero (local.get $c1))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w1)) (local.get $q)))) (v128.store64_lane 0 (local.get $c1) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c1) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c2) (v128.load64_zero (local.get $c2))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w2)) (local.get $q)))) (v128.store64_lane 0 (local.get $c2) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c2) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c3) (v128.load64_zero (local.get $c3))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w3)) (local.get $q)))) (v128.store64_lane 0 (local.get $c3) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c3) (local.get $t0))
            ;; the fourth
            (local.set $c (i32.load (i32.const 0x1d17c))) (v128.store16_lane 0 (local.get $c) (i8x16.min_u (v128.load16_splat (local.get $c)) (v128.load32_zero (i32.const 0x1d16c))))
            (local.set $v (v128.load offset=0x394170 (local.get $p))) (local.set $f (v128.load64_splat (i32.const 0x1d118))) (local.set $t0 (f32x4.mul (local.get $f) (i8x16.shuffle 4 5 6 7 4 5 6 7 8 9 10 11 8 9 10 11 (local.get $v) (local.get $v))))
            (local.set $s (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $t0) (local.get $f))) (local.set $c (i32.load (i32.const 0x1d0fc))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d08c))))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d09c)))))
            (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d0ac))))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d0bc)))))
            (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $t0) (local.get $f))) (local.set $c (i32.load (i32.const 0x1d0ec))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d04c))))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d05c)))))
            (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d06c))))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (v128.load32_splat (i32.const 0x1d07c)))))
            (local.set $t1 (v128.load64_splat (i32.const 0x1d138))) (local.set $s (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (f32x4.mul (local.get $t1) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $v) (local.get $v))) (local.get $t1))) (local.set $c (i32.load (i32.const 0x1d0dc))) (local.set $c1 (i32.add (local.get $c) (local.get $nx8))) (local.set $c2 (i32.add (local.get $c) (local.get $sz8))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz8)))
            (local.set $w0 (v128.load32_splat (i32.const 0x1d00c))) (v128.store (local.get $c) (f32x4.add (v128.load (local.get $c)) (f32x4.mul (local.get $s) (local.get $w0)))) (local.set $w1 (v128.load32_splat (i32.const 0x1d01c))) (v128.store (local.get $c1) (f32x4.add (v128.load (local.get $c1)) (f32x4.mul (local.get $s) (local.get $w1))))
            (local.set $w2 (v128.load32_splat (i32.const 0x1d02c))) (v128.store (local.get $c2) (f32x4.add (v128.load (local.get $c2)) (f32x4.mul (local.get $s) (local.get $w2)))) (local.set $w3 (v128.load32_splat (i32.const 0x1d03c))) (v128.store (local.get $c3) (f32x4.add (v128.load (local.get $c3)) (f32x4.mul (local.get $s) (local.get $w3))))
            (local.set $f (i8x16.shuffle 0 1 2 3 0 1 2 3 4 5 6 7 4 5 6 7 (local.get $f) (local.get $f))) (local.set $q (v128.load64_splat (i32.const 0x1d158))) (local.set $c (i32.load (i32.const 0x1d0cc))) (local.set $c1 (i32.add (local.get $c) (local.get $nx16))) (local.set $c2 (i32.add (local.get $c) (local.get $sz16))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz16)))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c) (v128.load64_zero (local.get $c))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w0)) (local.get $q)))) (v128.store64_lane 0 (local.get $c) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c1) (v128.load64_zero (local.get $c1))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w1)) (local.get $q)))) (v128.store64_lane 0 (local.get $c1) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c1) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c2) (v128.load64_zero (local.get $c2))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w2)) (local.get $q)))) (v128.store64_lane 0 (local.get $c2) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c2) (local.get $t0))
            (local.set $t0 (f32x4.add (v128.load64_lane offset=16 1 (local.get $c3) (v128.load64_zero (local.get $c3))) (f32x4.mul (f32x4.mul (local.get $f) (local.get $w3)) (local.get $q)))) (v128.store64_lane 0 (local.get $c3) (local.get $t0)) (v128.store64_lane offset=16 1 (local.get $c3) (local.get $t0))
          (br $laid)))
        (br_if $mixed (i32.ne (local.get $kinds) (i32.const 0x02020202))) (br_if $mixed (i32.eqz (i8x16.all_true (v128.load32_splat offset=0x5ec640 (local.get $i)))))
        ;; four of a piece's ice. v0 is an eighth or a quarter, so it may go into the shares along x first and no bit changes
        (v128.store (i32.const 0x1d180) (i32x4.shr_u (i32x4.sub (i32x4.add (i32x4.add (v128.load (i32.const 0x1d0d0)) (v128.load (i32.const 0x1d0e0))) (v128.load (i32.const 0x1d0f0))) (i32x4.add (v128.load (i32.const 0x1d0c0)) (v128.const i32x4 0x252b480 0x252b480 0x252b480 0x252b480))) (i32.const 3)))
        (v128.store (i32.const 0x1d190) (f32x4.mul (v128.load (i32.const 0x1d120)) (local.get $v0))) (v128.store (i32.const 0x1d1a0) (f32x4.mul (v128.load (i32.const 0x1d130)) (local.get $v0)))
        (v128.store (i32.const 0x1d1b0) (f32x4.mul (v128.load (i32.const 0x1d100)) (local.get $v0))) (v128.store (i32.const 0x1d1c0) (f32x4.mul (v128.load (i32.const 0x1d110)) (local.get $v0)))
        ;; the faces of ice have four bytes a cell
        (v128.store (i32.const 0x1d0d0) (i32x4.add (i32x4.shr_u (v128.load (i32.const 0x1d0d0)) (i32.const 1)) (v128.const i32x4 0x2c2e2e0 0x2c2e2e0 0x2c2e2e0 0x2c2e2e0)))
        (v128.store (i32.const 0x1d0e0) (i32x4.add (i32x4.shr_u (v128.load (i32.const 0x1d0e0)) (i32.const 1)) (v128.const i32x4 0x2c2e380 0x2c2e380 0x2c2e380 0x2c2e380)))
        (v128.store (i32.const 0x1d0f0) (i32x4.add (i32x4.shr_u (v128.load (i32.const 0x1d0f0)) (i32.const 1)) (v128.const i32x4 0x2c2e420 0x2c2e420 0x2c2e420 0x2c2e420)))
        ;; the first
        (local.set $c (i32.load (i32.const 0x1d170))) (v128.store16_lane 0 (local.get $c) (i8x16.min_u (v128.load16_splat (local.get $c)) (v128.load32_zero (i32.const 0x1d160))))
        (local.set $f (v128.load64_zero (i32.const 0x1d1b0))) (local.set $c (i32.load (i32.const 0x1d0f0))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d080))))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d090)))))
        (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d0a0))))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d0b0)))))
        (local.set $c (i32.load (i32.const 0x1d0e0))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d040))))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d050)))))
        (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d060))))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d070)))))
        (local.set $s (v128.load64_zero (i32.const 0x1d190))) (local.set $c (i32.load (i32.const 0x1d0d0))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (local.set $w0 (v128.load32_splat (i32.const 0x1d000))) (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $s) (local.get $w0)))) (local.set $w1 (v128.load32_splat (i32.const 0x1d010))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $s) (local.get $w1))))
        (local.set $w2 (v128.load32_splat (i32.const 0x1d020))) (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $s) (local.get $w2)))) (local.set $w3 (v128.load32_splat (i32.const 0x1d030))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $s) (local.get $w3))))
        (local.set $c (i32.load (i32.const 0x1d0c0))) (local.set $c1 (i32.add (local.get $c) (local.get $nx16))) (local.set $c2 (i32.add (local.get $c) (local.get $sz16))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz16)))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w0))) (f32.store offset=12 (local.get $c) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c)))) (f32.store offset=28 (local.get $c) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w1))) (f32.store offset=12 (local.get $c1) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c1)))) (f32.store offset=28 (local.get $c1) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c1))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w2))) (f32.store offset=12 (local.get $c2) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c2)))) (f32.store offset=28 (local.get $c2) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c2))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w3))) (f32.store offset=12 (local.get $c3) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c3)))) (f32.store offset=28 (local.get $c3) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c3))))
        (local.set $c (i32.load (i32.const 0x1d180))) (local.set $l (i32.load8_u offset=0x5ec640 (local.get $i))) (local.set $m (i32.load8_u offset=0xb45400 (local.get $c)))
        (if (local.get $m) (then (if (i32.eq (i32.load8_u offset=0xb152c0 (local.get $c)) (local.get $l)) (then (i32.store8 offset=0xb45400 (local.get $c) (i32.add (local.get $m) (i32.lt_u (local.get $m) (i32.const 255))))) (else (i32.store8 offset=0xb45400 (local.get $c) (i32.sub (local.get $m) (i32.const 1))))))
          (else (i32.store8 offset=0xb152c0 (local.get $c) (local.get $l)) (i32.store8 offset=0xb45400 (local.get $c) (i32.const 1))))
        ;; the second
        (local.set $c (i32.load (i32.const 0x1d174))) (v128.store16_lane 0 (local.get $c) (i8x16.min_u (v128.load16_splat (local.get $c)) (v128.load32_zero (i32.const 0x1d164))))
        (local.set $f (v128.load64_zero (i32.const 0x1d1b8))) (local.set $c (i32.load (i32.const 0x1d0f4))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d084))))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d094)))))
        (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d0a4))))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d0b4)))))
        (local.set $c (i32.load (i32.const 0x1d0e4))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d044))))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d054)))))
        (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d064))))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d074)))))
        (local.set $s (v128.load64_zero (i32.const 0x1d198))) (local.set $c (i32.load (i32.const 0x1d0d4))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (local.set $w0 (v128.load32_splat (i32.const 0x1d004))) (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $s) (local.get $w0)))) (local.set $w1 (v128.load32_splat (i32.const 0x1d014))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $s) (local.get $w1))))
        (local.set $w2 (v128.load32_splat (i32.const 0x1d024))) (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $s) (local.get $w2)))) (local.set $w3 (v128.load32_splat (i32.const 0x1d034))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $s) (local.get $w3))))
        (local.set $c (i32.load (i32.const 0x1d0c4))) (local.set $c1 (i32.add (local.get $c) (local.get $nx16))) (local.set $c2 (i32.add (local.get $c) (local.get $sz16))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz16)))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w0))) (f32.store offset=12 (local.get $c) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c)))) (f32.store offset=28 (local.get $c) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w1))) (f32.store offset=12 (local.get $c1) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c1)))) (f32.store offset=28 (local.get $c1) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c1))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w2))) (f32.store offset=12 (local.get $c2) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c2)))) (f32.store offset=28 (local.get $c2) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c2))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w3))) (f32.store offset=12 (local.get $c3) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c3)))) (f32.store offset=28 (local.get $c3) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c3))))
        (local.set $c (i32.load (i32.const 0x1d184))) (local.set $l (i32.load8_u offset=0x5ec641 (local.get $i))) (local.set $m (i32.load8_u offset=0xb45400 (local.get $c)))
        (if (local.get $m) (then (if (i32.eq (i32.load8_u offset=0xb152c0 (local.get $c)) (local.get $l)) (then (i32.store8 offset=0xb45400 (local.get $c) (i32.add (local.get $m) (i32.lt_u (local.get $m) (i32.const 255))))) (else (i32.store8 offset=0xb45400 (local.get $c) (i32.sub (local.get $m) (i32.const 1))))))
          (else (i32.store8 offset=0xb152c0 (local.get $c) (local.get $l)) (i32.store8 offset=0xb45400 (local.get $c) (i32.const 1))))
        ;; the third
        (local.set $c (i32.load (i32.const 0x1d178))) (v128.store16_lane 0 (local.get $c) (i8x16.min_u (v128.load16_splat (local.get $c)) (v128.load32_zero (i32.const 0x1d168))))
        (local.set $f (v128.load64_zero (i32.const 0x1d1c0))) (local.set $c (i32.load (i32.const 0x1d0f8))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d088))))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d098)))))
        (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d0a8))))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d0b8)))))
        (local.set $c (i32.load (i32.const 0x1d0e8))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d048))))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d058)))))
        (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d068))))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d078)))))
        (local.set $s (v128.load64_zero (i32.const 0x1d1a0))) (local.set $c (i32.load (i32.const 0x1d0d8))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (local.set $w0 (v128.load32_splat (i32.const 0x1d008))) (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $s) (local.get $w0)))) (local.set $w1 (v128.load32_splat (i32.const 0x1d018))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $s) (local.get $w1))))
        (local.set $w2 (v128.load32_splat (i32.const 0x1d028))) (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $s) (local.get $w2)))) (local.set $w3 (v128.load32_splat (i32.const 0x1d038))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $s) (local.get $w3))))
        (local.set $c (i32.load (i32.const 0x1d0c8))) (local.set $c1 (i32.add (local.get $c) (local.get $nx16))) (local.set $c2 (i32.add (local.get $c) (local.get $sz16))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz16)))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w0))) (f32.store offset=12 (local.get $c) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c)))) (f32.store offset=28 (local.get $c) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w1))) (f32.store offset=12 (local.get $c1) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c1)))) (f32.store offset=28 (local.get $c1) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c1))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w2))) (f32.store offset=12 (local.get $c2) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c2)))) (f32.store offset=28 (local.get $c2) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c2))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w3))) (f32.store offset=12 (local.get $c3) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c3)))) (f32.store offset=28 (local.get $c3) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c3))))
        (local.set $c (i32.load (i32.const 0x1d188))) (local.set $l (i32.load8_u offset=0x5ec642 (local.get $i))) (local.set $m (i32.load8_u offset=0xb45400 (local.get $c)))
        (if (local.get $m) (then (if (i32.eq (i32.load8_u offset=0xb152c0 (local.get $c)) (local.get $l)) (then (i32.store8 offset=0xb45400 (local.get $c) (i32.add (local.get $m) (i32.lt_u (local.get $m) (i32.const 255))))) (else (i32.store8 offset=0xb45400 (local.get $c) (i32.sub (local.get $m) (i32.const 1))))))
          (else (i32.store8 offset=0xb152c0 (local.get $c) (local.get $l)) (i32.store8 offset=0xb45400 (local.get $c) (i32.const 1))))
        ;; the fourth
        (local.set $c (i32.load (i32.const 0x1d17c))) (v128.store16_lane 0 (local.get $c) (i8x16.min_u (v128.load16_splat (local.get $c)) (v128.load32_zero (i32.const 0x1d16c))))
        (local.set $f (v128.load64_zero (i32.const 0x1d1c8))) (local.set $c (i32.load (i32.const 0x1d0fc))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d08c))))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d09c)))))
        (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d0ac))))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d0bc)))))
        (local.set $c (i32.load (i32.const 0x1d0ec))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d04c))))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d05c)))))
        (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d06c))))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $f) (v128.load32_splat (i32.const 0x1d07c)))))
        (local.set $s (v128.load64_zero (i32.const 0x1d1a8))) (local.set $c (i32.load (i32.const 0x1d0dc))) (local.set $c1 (i32.add (local.get $c) (local.get $nx4))) (local.set $c2 (i32.add (local.get $c) (local.get $sz4))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz4)))
        (local.set $w0 (v128.load32_splat (i32.const 0x1d00c))) (v128.store64_lane 0 (local.get $c) (f32x4.add (v128.load64_zero (local.get $c)) (f32x4.mul (local.get $s) (local.get $w0)))) (local.set $w1 (v128.load32_splat (i32.const 0x1d01c))) (v128.store64_lane 0 (local.get $c1) (f32x4.add (v128.load64_zero (local.get $c1)) (f32x4.mul (local.get $s) (local.get $w1))))
        (local.set $w2 (v128.load32_splat (i32.const 0x1d02c))) (v128.store64_lane 0 (local.get $c2) (f32x4.add (v128.load64_zero (local.get $c2)) (f32x4.mul (local.get $s) (local.get $w2)))) (local.set $w3 (v128.load32_splat (i32.const 0x1d03c))) (v128.store64_lane 0 (local.get $c3) (f32x4.add (v128.load64_zero (local.get $c3)) (f32x4.mul (local.get $s) (local.get $w3))))
        (local.set $c (i32.load (i32.const 0x1d0cc))) (local.set $c1 (i32.add (local.get $c) (local.get $nx16))) (local.set $c2 (i32.add (local.get $c) (local.get $sz16))) (local.set $c3 (i32.add (local.get $c1) (local.get $sz16)))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w0))) (f32.store offset=12 (local.get $c) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c)))) (f32.store offset=28 (local.get $c) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w1))) (f32.store offset=12 (local.get $c1) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c1)))) (f32.store offset=28 (local.get $c1) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c1))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w2))) (f32.store offset=12 (local.get $c2) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c2)))) (f32.store offset=28 (local.get $c2) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c2))))
        (local.set $t0 (f32x4.mul (local.get $f) (local.get $w3))) (f32.store offset=12 (local.get $c3) (f32.add (f32x4.extract_lane 0 (local.get $t0)) (f32.load offset=12 (local.get $c3)))) (f32.store offset=28 (local.get $c3) (f32.add (f32x4.extract_lane 1 (local.get $t0)) (f32.load offset=28 (local.get $c3))))
        (local.set $c (i32.load (i32.const 0x1d18c))) (local.set $l (i32.load8_u offset=0x5ec643 (local.get $i))) (local.set $m (i32.load8_u offset=0xb45400 (local.get $c)))
        (if (local.get $m) (then (if (i32.eq (i32.load8_u offset=0xb152c0 (local.get $c)) (local.get $l)) (then (i32.store8 offset=0xb45400 (local.get $c) (i32.add (local.get $m) (i32.lt_u (local.get $m) (i32.const 255))))) (else (i32.store8 offset=0xb45400 (local.get $c) (i32.sub (local.get $m) (i32.const 1))))))
          (else (i32.store8 offset=0xb152c0 (local.get $c) (local.get $l)) (i32.store8 offset=0xb45400 (local.get $c) (i32.const 1))))
        (br $laid))
      ;; four of several kinds, or fewer than four
      (v128.store (i32.const 0x1d180) (i32x4.shr_u (i32x4.sub (i32x4.add (i32x4.add (v128.load (i32.const 0x1d0d0)) (v128.load (i32.const 0x1d0e0))) (v128.load (i32.const 0x1d0f0))) (i32x4.add (v128.load (i32.const 0x1d0c0)) (v128.const i32x4 0x252b480 0x252b480 0x252b480 0x252b480))) (i32.const 3)))
      (local.set $j (i32.const 0))
      (loop $each
        (call $splat_one (local.get $i) (local.get $j)) (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br_if $each (i32.and (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 4))) (i32.const 16)) (i32.lt_u (local.get $i) (local.get $n)))))
      (local.set $i (i32.sub (local.get $i) (i32.const 4))))
    (local.set $p (i32.add (local.get $p) (i32.const 64)))
    (br_if $four (i32.lt_s (local.tee $i (i32.add (local.get $i) (i32.const 4))) (local.get $n))))))
  (call $splat_spread) (call $splat_rows))
