;; =====================================================================================================
;; 66_part.wat -- tier S8a, call 16, pieces of ice come apart and join.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   A piece of ice is a crowd of frozen parcels under one name. This call finds which of them still hang together.
;;   Where a piece has melted through, its largest part keeps the name and the others get names of their own. Bits too
;;   small for a piece turn to slush, and enough cold slush at rest turns to a piece. A cold spot that has the name of
;;   a piece takes in the pieces that it touches, a cold thing freezes in, and a warm one comes free.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): ice melts through, comes apart, freezes together and lifts a cold
;;   ball. The gate P3 holds its bits and P4 what it changed, `up` among it.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly. $c_part
;;   counts the parcels of each part in whole numbers, a stretch at a time.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 16; part 3, items 11 and 12; B5 (w_anchor, w_tool); B3 (law 5, and 10 in lm).
;; REFEREE. holon-splash-ref/src/ice.rs, `Splash::part`, `join_things`, `head`, `vote`; flow.rs, `live`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: pl, and a 0 in the sixteen places of pk after the last parcel; lc and ln, the name of a cell and the
;;   votes behind it; `up`, which leads from a cell with a name to a lower one of its part, and from the lowest, the
;;   head, to itself; un, the cold slush at rest in a cell, then at a head the parcels of that name in its part, and
;;   last the name that part goes by; of a thing the piece that holds it (236); of a piece whether it stands fast
;;   (244, 228), and the whole record of one that is new or taken. Reads: px, pv, pk, ph, ul, ur, tools, mv, law; n,
;;   nc, nx, ny, nz, sz, ppc, lm, nice, frame. In the room of the copies: from 0x6c48d0 on (px2) the stretches, 16
;;   bytes each, a stretch being parcels of ice that follow one another in one cell under one name: 0 the first, 4 how
;;   many, 8 their cell, 12 their name. From 0xa24c80 on (pt2) the cells that began a part, 4 bytes each.
;;   Working room, 0x1d000 to 0x1d390:
;;     0x1d000 the name each piece goes by now, 64 bytes; 0x1d040 its largest part, 8 bytes a name: 0 head, 4 parcels
;;     0x1d240 how many parcels of each name stand on the floor, 4 bytes a name
;;     0x1d340 how far off the nine lower neighbours of a cell are, 4 bytes each
;;     0x1d370 1, nx, sz and 0 as f32, how far apart two cells are along x, y and z
;;     0x1d380 which of the first eight lower neighbours have a cell's name, a byte a cell for sixteen cells
;;
;; CALLS.     $mover, $dot3 (10_sums.wat); $crack_blank, $name (62_crack.wat).
;; CALLED BY. 99_calls.wat: $c_part.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (ninth_neighbour, equal_parts, foot_count, foot_height,
;;            slush_spin, lets_go, slush_cold, held_by_thing, outside, one_asking, asks_on, before_the_stretch,
;;            behind_the_stretch, half_a_row, floor_for_all).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   It works where the count of steps leaves 5 when divided by 6. The order: the things, by the votes of call 14 a
;;   step before; the cold spots; the stretches and their votes; the parts and their names; the feet; the votes again.
;;   A thing that is not free to move is passed over, and one without a heat for a kelvin counts as cold. Each cell
;;   with a name, from the lowest up, is joined with its lower neighbours of that name, in the order of 0x1d340: over
;;   sides and edges, so cells that meet only at a corner stay apart. The lower of two heads stays head. The gate
;;   holds `up`, so a way is made shorter where the referee does it, once for each parcel that asks.
;;   Of equal parts the first keeps the name. New names go out in the order of the heads; a part that gets none is
;;   slush. A stretch votes at once and leaves what its parcels would one by one. The feet count under the new names.
;;   A cell outside ul to ur of its row ends without a name. The sixteen at a row's end leave the next row as it is.
;;
;; CONSTANTS. 12 parcels: the least piece and the least foot. 36: the least piece out of slush. 3/4 of ppc: the cold
;;   slush that fills a cell. 255: the name of such a cell, and the most votes. 9/10 of lm: cold slush has lost more.
;;   100: 10 cells a second, squared, under which slush rests. 0.35 of its skin in ice: a cold thing freezes in; under
;;   0.05, or 3 K over law 5, it comes free. 2.8 cells: the top of a foot. 2^23: a cell's number in an f32's bits.
;; =====================================================================================================

;; a cold thing with 0.35 of its skin in ice is held by it. With under 0.05, or warm, it comes free
(func $part_join (local $b i32) (local $m i32) (local $l i32) (local $to i32) (local $held i32) (local $cap f32)
  (local.set $b (i32.const 1)) (local.set $m (i32.const 0x8180))
  (loop $thing
    (if (i32.and (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0)) (i32.eqz (i32.load offset=228 (local.get $m)))) (then
      (local.set $l (i32.load offset=296 (local.get $m))) (local.set $held (i32.ne (i32.load offset=236 (local.get $m)) (local.get $b))) (local.set $cap (f32.load offset=200 (local.get $m))) (local.set $to (local.get $b))
      (if (i32.ge_u (local.get $l) (i32.const 25)) (then (if (i32.load offset=224 (call $mover (local.get $l))) (then
        (if (i32.or (f32.le (local.get $cap) (f32.const 0)) (f32.lt (f32.demote_f64 (f64.div (f64.convert_i64_s (i64.load offset=208 (local.get $m))) (f64.promote_f32 (local.get $cap))))
            (f32.add (f32.load (i32.const 0x4d4)) (select (f32.const 3) (f32.const 0) (local.get $held))))) (then
          (if (f32.ge (f32.convert_i32_s (i32.load offset=288 (local.get $m))) (f32.mul (f32.load offset=176 (local.get $m)) (select (f32.const 0.05) (f32.const 0.35) (local.get $held)))) (then (local.set $to (local.get $l))))))))))
      (i32.store offset=236 (local.get $m) (local.get $to))))
    (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $thing (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25)))))
;; the head of the part of cell $c. On the way every step is made to lead two up
(func $part_head (param $c i32) (result i32) (local $a i32) (local $b i32)
  (loop $on
    (if (i32.eq (local.tee $a (i32.load offset=0x3819640 (i32.shl (local.get $c) (i32.const 2)))) (local.get $c)) (then (return (local.get $c))))
    (if (i32.eq (local.tee $b (i32.load offset=0x3819640 (i32.shl (local.get $a) (i32.const 2)))) (local.get $a)) (then (return (local.get $a))))
    (i32.store offset=0x3819640 (i32.shl (local.get $c) (i32.const 2)) (local.get $b)) (local.set $c (local.get $b)) (br $on))
  (unreachable))
;; the head of the cell $c, asked for by $n parcels in turn: each asking shortens the way until it is one step
(func $part_heads (param $c i32) (param $n i32) (result i32) (local $h i32)
  (loop $ask (local.set $h (call $part_head (local.get $c)))
    (br_if $ask (i32.and (i32.gt_s (local.tee $n (i32.sub (local.get $n) (i32.const 1))) (i32.const 0)) (i32.ne (i32.load offset=0x3819640 (i32.shl (local.get $c) (i32.const 2))) (local.get $h)))))
  (local.get $h))
;; each cell goes by the name that most of its parcels of ice have, by the majority vote of Boyer and Moore: the name on top is
;; backed by its own and outvoted by others. A whole stretch votes at once, slush not at all
(func $part_votes (param $nc i32) (param $last i32) (local $c i32) (local $l i32) (local $k i32) (local $n i32) (local $top i32) (local $s i32)
  (loop $clean (v128.store offset=0xb152c0 (local.get $c) (v128.const i64x2 0 0)) (v128.store offset=0xb45400 (local.get $c) (v128.const i64x2 0 0)) (br_if $clean (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 16))) (local.get $nc))))
  (local.set $s (i32.const 16))
  (block $end (loop $vote (br_if $end (i32.gt_u (local.get $s) (local.get $last)))
    (local.set $c (i32.load offset=0x6c48c8 (local.get $s))) (local.set $l (i32.load offset=0x6c48cc (local.get $s))) (local.set $k (select (i32.load offset=0x6c48c4 (local.get $s)) (i32.const 0) (local.get $l))) (local.set $top (i32.load8_u offset=0xb152c0 (local.get $c)))
    (local.set $n (i32.add (i32.load8_u offset=0xb45400 (local.get $c)) (select (local.get $k) (i32.sub (i32.const 0) (local.get $k)) (i32.eq (local.get $top) (local.get $l)))))
    ;; below nothing the voter's name is on top, with what it had left
    (local.set $k (i32.shr_s (local.get $n) (i32.const 31))) (local.set $n (i32.sub (i32.xor (local.get $n) (local.get $k)) (local.get $k)))
    (i32.store8 offset=0xb152c0 (local.get $c) (select (local.get $l) (local.get $top) (local.get $k))) (i32.store8 offset=0xb45400 (local.get $c) (select (local.get $n) (i32.const 255) (i32.lt_u (local.get $n) (i32.const 255))))
    (local.set $s (i32.add (local.get $s) (i32.const 16))) (br $vote))))
;; the cells of a row outside its stretch at work go by no name
(func $part_rest (local $r i32) (local $rows i32) (local $nx i32) (local $c i32) (local $x i32) (local $at v128) (local $keep v128) (local $a v128) (local $b v128) (local $w v128)
  (local.set $nx (i32.load (i32.const 0x450))) (local.set $rows (i32.mul (i32.load (i32.const 0x454)) (i32.load (i32.const 0x458)))) (local.set $w (i8x16.splat (local.get $nx)))
  (loop $row
    (local.set $a (v128.load8_splat offset=0x34000 (local.get $r))) (local.set $b (v128.load8_splat offset=0x38000 (local.get $r))) (local.set $x (i32.const 0)) (local.set $at (v128.const i8x16 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15))
    (loop $on
      ;; what lies past the row's end is the next row's: it stays
      (local.set $keep (v128.or (v128.andnot (i8x16.ge_u (local.get $at) (local.get $a)) (i8x16.ge_u (local.get $at) (local.get $b))) (i8x16.ge_u (local.get $at) (local.get $w))))
      (v128.store offset=0xb152c0 (i32.add (local.get $c) (local.get $x)) (v128.and (v128.load offset=0xb152c0 (i32.add (local.get $c) (local.get $x))) (local.get $keep))) (v128.store offset=0xb45400 (i32.add (local.get $c) (local.get $x)) (v128.and (v128.load offset=0xb45400 (i32.add (local.get $c) (local.get $x))) (local.get $keep)))
      (local.set $at (i8x16.add (local.get $at) (v128.const i8x16 16 16 16 16 16 16 16 16 16 16 16 16 16 16 16 16))) (br_if $on (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 16))) (local.get $nx))))
    (local.set $c (i32.add (local.get $c) (local.get $nx))) (br_if $row (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $rows)))))

;; a cold spot with a name of its own takes the pieces in its reach
(func $part_spots (param $n i32) (local $t i32) (local $l i32) (local $i i32) (local $j i32) (local $b i32) (local $m i32) (local $o i32) (local $bits i32) (local $some i32) (local $p v128) (local $d v128) (local $r f32)
  (v128.store (i32.const 0x1d000) (v128.const i32x4 0x03020100 0x07060504 0x0b0a0908 0x0f0e0d0c)) (v128.store (i32.const 0x1d010) (v128.const i32x4 0x13121110 0x17161514 0x1b1a1918 0x1f1e1d1c))
  (v128.store (i32.const 0x1d020) (v128.const i32x4 0x23222120 0x27262524 0x2b2a2928 0x2f2e2d2c)) (v128.store (i32.const 0x1d030) (v128.const i32x4 0x33323130 0x37363534 0x3b3a3938 0x3f3e3d3c))
  (local.set $t (i32.const 0x600))
  (loop $tool
    (block $no (local.set $l (i32.load offset=28 (local.get $t)))
      (br_if $no (f32.ge (f32.load offset=16 (local.get $t)) (f32.const 0))) (br_if $no (i32.lt_u (local.get $l) (i32.const 25))) (br_if $no (i32.eqz (i32.load offset=224 (call $mover (local.get $l)))))
      (local.set $p (v128.load (local.get $t))) (local.set $r (f32x4.extract_lane 3 (local.get $p))) (local.set $r (f32.mul (local.get $r) (local.get $r))) (local.set $i (i32.const 0))
      (loop $sixteen
        (local.set $bits (i8x16.bitmask (v128.andnot (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (i8x16.splat (i32.const 2))) (i8x16.eq (v128.load offset=0x5ec640 (local.get $i)) (v128.const i64x2 0 0)))))
        (block $end (loop $parcel (br_if $end (i32.eqz (local.get $bits)))
          (local.set $j (i32.add (local.get $i) (i32.ctz (local.get $bits)))) (local.set $bits (i32.and (local.get $bits) (i32.sub (local.get $bits) (i32.const 1))))
          ;; a piece that it has already needs no second look
          (br_if $parcel (i32.eq (i32.load8_u offset=0x1d000 (local.tee $b (i32.load8_u offset=0x5ec640 (local.get $j)))) (local.get $l)))
          (local.set $d (f32x4.sub (v128.load offset=0x214000 (i32.shl (local.get $j) (i32.const 4))) (local.get $p)))
          (if (f32.lt (call $dot3 (local.get $d) (local.get $d)) (local.get $r)) (then (i32.store8 offset=0x1d000 (local.get $b) (local.get $l)) (local.set $some (i32.const 1)))) (br $parcel)))
        (br_if $sixteen (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $n)))))
    (br_if $tool (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 32))) (i32.const 0x680))))
  (if (i32.eqz (local.get $some)) (then (return)))
  ;; a piece that is taken is no more: its hold on the floor and the things in it go to the one that takes it
  (local.set $b (i32.const 25))
  (loop $piece
    (if (i32.ne (local.tee $l (i32.load8_u offset=0x1d000 (local.get $b))) (local.get $b)) (then (local.set $m (call $mover (local.get $b)))
      (if (i32.load offset=244 (local.get $m)) (then (local.set $o (call $mover (local.get $l))) (i32.store offset=244 (local.get $o) (i32.const 1)) (i32.store offset=228 (local.get $o) (i32.const 1))))
      (call $crack_blank (local.get $m)) (local.set $o (i32.const 0x8180))
      (loop $thing (if (i32.eq (i32.load offset=236 (local.get $o)) (local.get $b)) (then (i32.store offset=236 (local.get $o) (local.get $l)))) (br_if $thing (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 384))) (i32.const 0xa580))))))
    (br_if $piece (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 64))))
  (local.set $i (i32.const 0))
  (loop $parcel (if (i32.eq (i32.and (i32.load8_u offset=0x5d4500 (local.get $i)) (i32.const 3)) (i32.const 2)) (then (i32.store8 offset=0x5ec640 (local.get $i) (i32.load8_u offset=0x1d000 (i32.load8_u offset=0x5ec640 (local.get $i)))))) (br_if $parcel (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; call 16, on every sixth step: the things and the cold spots; the stretches of ice and the names of their cells; the
;; parts, how large they are and what they are called; the feet; and the names of the cells once more
(func $c_part
  (local $n i32) (local $nc i32) (local $nx i32) (local $sz i32) (local $i i32) (local $j i32) (local $bits i32) (local $c i32) (local $l i32) (local $a i32) (local $b i32) (local $k i32) (local $s i32) (local $last i32) (local $next i32) (local $first i32) (local $oc i32) (local $ol i32)
  (local $still i32) (local $loose i32) (local $head i32) (local $mine i32) (local $to i32) (local $births i32) (local $m i32) (local $near i32) (local $far i32) (local $same v128) (local $x v128) (local $ice v128)
  (if (i32.ne (i32.rem_s (i32.load (i32.const 0x448)) (i32.const 6)) (i32.const 5)) (then (return))) (call $part_join)
  (local.set $n (i32.load (i32.const 0x400))) (local.set $nc (i32.load (i32.const 0x460))) (local.set $nx (i32.load (i32.const 0x450))) (local.set $sz (i32.load (i32.const 0x45c)))
  ;; the sixteen places after the last parcel are marked empty, so that a scan by sixteen needs no last step of its own
  (v128.store offset=0x5d4500 (local.get $n) (v128.const i64x2 0 0)) (call $part_spots (local.get $n))
  (loop $clean (v128.store offset=0x38d9780 (local.get $c) (v128.const i64x2 0 0)) (v128.store offset=0x38d9790 (local.get $c) (v128.const i64x2 0 0)) (br_if $clean (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 32))) (i32.shl (local.get $nc) (i32.const 2)))))
  ;; the stretches of ice. Slush counts for its cell when it is cold and at rest
  (local.set $still (i32.mul (i32.sub (i32.const 0) (i32.div_s (i32.load (i32.const 0x480)) (i32.const 10))) (i32.const 9))) (local.set $ice (i8x16.splat (i32.const 2)))
  (v128.store (i32.const 0x1d370) (f32x4.replace_lane 2 (f32x4.replace_lane 1 (v128.const f32x4 1 0 0 0) (f32.convert_i32_s (local.get $nx))) (f32.convert_i32_s (local.get $sz))))
  (loop $sixteen
    (local.set $bits (i8x16.bitmask (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (local.get $ice))))
    (block $end (loop $parcel (br_if $end (i32.eqz (local.get $bits)))
      (local.set $j (i32.add (local.get $i) (i32.ctz (local.get $bits)))) (local.set $bits (i32.and (local.get $bits) (i32.sub (local.get $bits) (i32.const 1))))
      ;; its cell: whole numbers under 2^23 are exact in f32, and 2^23 more puts them in the last bits
      (local.set $x (f32x4.mul (f32x4.floor (v128.load offset=0x214000 (i32.shl (local.get $j) (i32.const 4)))) (v128.load (i32.const 0x1d370))))
      (local.set $c (i32.sub (i32.reinterpret_f32 (f32.add (f32.add (f32.add (f32x4.extract_lane 0 (local.get $x)) (f32x4.extract_lane 1 (local.get $x))) (f32x4.extract_lane 2 (local.get $x))) (f32.const 0x1p23))) (i32.const 0x4b000000)))
      (if (i32.eqz (local.tee $l (i32.load8_u offset=0x5ec640 (local.get $j)))) (then (if (i32.lt_s (i32.load offset=0x514280 (i32.shl (local.get $j) (i32.const 2))) (i32.mul (i32.sub (i32.const 0) (i32.div_s (i32.load offset=0x1418 (i32.shl (i32.shr_u (i32.load8_u offset=0x5d4500 (local.get $j)) (i32.const 2)) (i32.const 7))) (i32.const 10))) (i32.const 9))) (then
        (local.set $x (v128.load offset=0x394140 (i32.shl (local.get $j) (i32.const 4)))) (local.set $x (f32x4.mul (local.get $x) (local.get $x)))
        (if (f32.lt (f32.add (f32.add (f32x4.extract_lane 0 (local.get $x)) (f32x4.extract_lane 1 (local.get $x))) (f32x4.extract_lane 2 (local.get $x))) (f32.const 100)) (then
          (local.set $a (i32.shl (local.get $c) (i32.const 2))) (i32.store offset=0x38d9780 (local.get $a) (i32.add (i32.load offset=0x38d9780 (local.get $a)) (i32.const 1))) (local.set $loose (i32.add (local.get $loose) (i32.const 1)))))))))
      ;; it goes on with the last stretch or begins one; its record is written either way
      (local.set $a (i32.ne (i32.or (i32.xor (local.get $j) (local.get $next)) (i32.or (i32.xor (local.get $c) (local.get $oc)) (i32.xor (local.get $l) (local.get $ol)))) (i32.const 0)))
      (local.set $last (i32.add (local.get $last) (i32.shl (local.get $a) (i32.const 4)))) (local.set $first (select (local.get $j) (local.get $first) (local.get $a))) (local.set $oc (local.get $c)) (local.set $ol (local.get $l)) (local.set $next (i32.add (local.get $j) (i32.const 1)))
      (i32.store offset=0x6c48c0 (local.get $last) (local.get $first)) (i32.store offset=0x6c48c4 (local.get $last) (i32.sub (local.get $next) (local.get $first))) (i32.store offset=0x6c48c8 (local.get $last) (local.get $c)) (i32.store offset=0x6c48cc (local.get $last) (local.get $l)) (br $parcel)))
    (br_if $sixteen (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $n))))
  (call $part_votes (local.get $nc) (local.get $last))
  (if (i32.eqz (i32.or (i32.load (i32.const 0x420)) (local.get $loose))) (then (return)))
  ;; a cell of no piece that slush fills by three quarters goes by the name 255
  (if (local.get $loose) (then (local.set $s (i32.const 16)) (local.set $k (i32.mul (i32.load (i32.const 0x468)) (i32.const 3)))
    (loop $slush
      (if (i32.eqz (i32.load offset=0x6c48cc (local.get $s))) (then (local.set $c (i32.load offset=0x6c48c8 (local.get $s))) (local.set $a (i32.shl (local.get $c) (i32.const 2)))
        (if (i32.and (i32.eqz (i32.load8_u offset=0xb152c0 (local.get $c))) (i32.ge_s (i32.shl (i32.load offset=0x38d9780 (local.get $a)) (i32.const 2)) (local.get $k))) (then (i32.store8 offset=0xb152c0 (local.get $c) (i32.const 255)))) (i32.store offset=0x38d9780 (local.get $a) (i32.const 0))))
      (br_if $slush (i32.le_u (local.tee $s (i32.add (local.get $s) (i32.const 16))) (local.get $last))))))
  ;; the parts: each cell with a name, from the lowest up, is joined with those of its nine lower neighbours that have the same
  (i32.store (i32.const 0x1d340) (i32.const 1)) (i32.store (i32.const 0x1d344) (local.get $nx)) (i32.store (i32.const 0x1d348) (local.get $sz)) (i32.store (i32.const 0x1d34c) (i32.add (local.get $nx) (i32.const 1))) (i32.store (i32.const 0x1d350) (i32.sub (local.get $nx) (i32.const 1)))
  (i32.store (i32.const 0x1d354) (i32.add (local.get $sz) (i32.const 1))) (i32.store (i32.const 0x1d358) (i32.sub (local.get $sz) (i32.const 1))) (i32.store (i32.const 0x1d35c) (i32.add (local.get $sz) (local.get $nx))) (i32.store (i32.const 0x1d360) (i32.sub (local.get $sz) (local.get $nx)))
  (local.set $i (i32.const 0))
  (loop $sixteen (local.set $x (v128.load offset=0xb152c0 (local.get $i)))
    (if (v128.any_true (local.get $x)) (then (local.set $bits (i32.xor (i8x16.bitmask (i8x16.eq (local.get $x) (v128.const i64x2 0 0))) (i32.const 0xffff)))
      ;; which neighbours have the same name, of sixteen cells at once: a byte for the first eight and a bit for the ninth
      (local.set $far (i8x16.bitmask (i8x16.eq (local.get $x) (v128.load offset=0xb152c0 (i32.sub (local.get $i) (i32.load (i32.const 0x1d360))))))) (local.set $same (v128.const i64x2 0 0)) (local.set $s (i32.const 28))
      (loop $near (local.set $same (i8x16.sub (i8x16.add (local.get $same) (local.get $same)) (i8x16.eq (local.get $x) (v128.load offset=0xb152c0 (i32.sub (local.get $i) (i32.load offset=0x1d340 (local.get $s)))))))
        (br_if $near (i32.ge_s (local.tee $s (i32.sub (local.get $s) (i32.const 4))) (i32.const 0))))
      (v128.store (i32.const 0x1d380) (local.get $same))
      (loop $cell (local.set $c (i32.ctz (local.get $bits)))
        (local.set $near (i32.or (i32.load8_u offset=0x1d380 (local.get $c)) (i32.shl (i32.and (i32.shr_u (local.get $far) (local.get $c)) (i32.const 1)) (i32.const 8)))) (local.set $c (i32.add (local.get $i) (local.get $c))) (local.set $mine (local.get $c))
        (if (local.get $near) (then
          ;; the cell leads to what was its head when it last looked; $head is its head now
          (local.set $b (i32.sub (local.get $c) (i32.load offset=0x1d340 (i32.shl (i32.ctz (local.get $near)) (i32.const 2))))) (local.set $head (i32.load offset=0x3819640 (i32.shl (local.get $b) (i32.const 2))))
          (if (i32.ne (i32.load offset=0x3819640 (i32.shl (local.get $head) (i32.const 2))) (local.get $head)) (then (local.set $head (call $part_head (local.get $b))))) (local.set $mine (local.get $head))
          (block $all (loop $next (br_if $all (i32.eqz (local.tee $near (i32.and (local.get $near) (i32.sub (local.get $near) (i32.const 1))))))
            (local.set $b (i32.sub (local.get $c) (i32.load offset=0x1d340 (i32.shl (i32.ctz (local.get $near)) (i32.const 2))))) (local.set $mine (local.get $head))
            (br_if $next (i32.eq (i32.load offset=0x3819640 (i32.shl (local.get $b) (i32.const 2))) (local.get $head)))
            (if (i32.gt_u (local.tee $a (call $part_head (local.get $b))) (local.get $head)) (then (i32.store offset=0x3819640 (i32.shl (local.get $a) (i32.const 2)) (local.get $head))) (else
              (i32.store offset=0x3819640 (i32.shl (local.get $head) (i32.const 2)) (local.get $a)) (local.set $head (local.get $a)))) (br $next))))
          (else (i32.store offset=0xa24c80 (local.get $births) (local.get $c)) (local.set $births (i32.add (local.get $births) (i32.const 4)))))
        (i32.store offset=0x3819640 (i32.shl (local.get $c) (i32.const 2)) (local.get $mine))
        (br_if $cell (local.tee $bits (i32.and (local.get $bits) (i32.sub (local.get $bits) (i32.const 1))))))))
    (br_if $sixteen (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $nc))))
  ;; how many parcels of its own name each part holds
  (local.set $s (i32.const 16))
  (block $end (loop $count (br_if $end (i32.gt_u (local.get $s) (local.get $last)))
    (local.set $c (i32.load offset=0x6c48c8 (local.get $s))) (local.set $l (i32.load offset=0x6c48cc (local.get $s)))
    (if (i32.eq (i32.load8_u offset=0xb152c0 (local.get $c)) (select (local.get $l) (i32.const 255) (local.get $l))) (then (local.set $k (i32.load offset=0x6c48c4 (local.get $s)))
      (local.set $a (i32.load offset=0x3819640 (i32.shl (local.get $c) (i32.const 2))))
      (if (i32.ne (i32.load offset=0x3819640 (i32.shl (local.get $a) (i32.const 2))) (local.get $a)) (then (local.set $a (call $part_heads (local.get $c) (local.get $k)))))
      (local.set $a (i32.shl (local.get $a) (i32.const 2))) (i32.store offset=0x38d9780 (local.get $a) (i32.add (i32.load offset=0x38d9780 (local.get $a)) (local.get $k)))))
    (local.set $s (i32.add (local.get $s) (i32.const 16))) (br $count)))
  ;; the largest part keeps the name, the first of them where two are as large
  (local.set $s (i32.const 0)) (loop $clean (v128.store offset=0x1d040 (local.get $s) (v128.const i64x2 0 0)) (br_if $clean (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 16))) (i32.const 0x300))))
  (local.set $s (i32.const 0))
  (block $end (loop $part (br_if $end (i32.ge_u (local.get $s) (local.get $births))) (local.set $c (i32.load offset=0xa24c80 (local.get $s))) (local.set $a (i32.shl (local.get $c) (i32.const 2)))
    (if (i32.eq (i32.load offset=0x3819640 (local.get $a)) (local.get $c)) (then (if (i32.ne (local.tee $l (i32.load8_u offset=0xb152c0 (local.get $c))) (i32.const 255)) (then
      (if (i32.gt_s (local.tee $k (i32.load offset=0x38d9780 (local.get $a))) (i32.load offset=0x1d044 (local.tee $l (i32.shl (local.get $l) (i32.const 3))))) (then (i32.store offset=0x1d040 (local.get $l) (local.get $c)) (i32.store offset=0x1d044 (local.get $l) (local.get $k))))))))
    (local.set $s (i32.add (local.get $s) (i32.const 4))) (br $part)))
  ;; the others get one if they are large enough, slush three times as large
  (local.set $s (i32.const 0))
  (block $end (loop $part (br_if $end (i32.ge_u (local.get $s) (local.get $births))) (local.set $c (i32.load offset=0xa24c80 (local.get $s))) (local.set $a (i32.shl (local.get $c) (i32.const 2)))
    (if (i32.eq (i32.load offset=0x3819640 (local.get $a)) (local.get $c)) (then (local.set $k (i32.load offset=0x38d9780 (local.get $a))) (local.set $to (i32.const 0))
      (if (i32.eq (local.tee $l (i32.load8_u offset=0xb152c0 (local.get $c))) (i32.const 255)) (then (if (i32.ge_s (local.get $k) (i32.const 36)) (then (local.set $to (call $name (i32.const 0) (local.get $k)))))) (else
        (if (i32.ge_s (local.get $k) (i32.const 12)) (then (local.set $to (local.get $l)) (if (i32.ne (i32.load offset=0x1d040 (i32.shl (local.get $l) (i32.const 3))) (local.get $c)) (then (local.set $to (call $name (local.get $l) (local.get $k)))))))))
      (i32.store offset=0x38d9780 (local.get $a) (local.get $to))))
    (local.set $s (i32.add (local.get $s) (i32.const 4))) (br $part)))
  ;; the parcels take their part's name. One that is not in its own piece's cells keeps its name while that piece is large enough
  (local.set $s (i32.const 16))
  (block $end (loop $take (br_if $end (i32.gt_u (local.get $s) (local.get $last)))
    (local.set $c (i32.load offset=0x6c48c8 (local.get $s))) (local.set $l (i32.load offset=0x6c48cc (local.get $s))) (local.set $k (i32.load offset=0x6c48c4 (local.get $s))) (local.set $to (local.get $l))
    (if (i32.eq (i32.load8_u offset=0xb152c0 (local.get $c)) (select (local.get $l) (i32.const 255) (local.get $l))) (then (local.set $a (i32.load offset=0x3819640 (i32.shl (local.get $c) (i32.const 2))))
      (if (i32.ne (i32.load offset=0x3819640 (i32.shl (local.get $a) (i32.const 2))) (local.get $a)) (then (local.set $a (call $part_heads (local.get $c) (local.get $k))))) (local.set $to (i32.load offset=0x38d9780 (i32.shl (local.get $a) (i32.const 2)))))
      (else (if (i32.lt_s (i32.load offset=0x1d044 (i32.shl (local.get $l) (i32.const 3))) (i32.const 12)) (then (local.set $to (i32.const 0))))))
    (local.set $j (i32.load offset=0x6c48c0 (local.get $s))) (local.set $k (i32.add (local.get $j) (local.get $k)))
    (if (i32.ne (local.get $to) (local.get $l)) (then (i32.store offset=0x6c48cc (local.get $s) (local.get $to)) (local.set $a (local.get $j))
      (loop $each (i32.store8 offset=0x5ec640 (local.get $a) (local.get $to)) (br_if $each (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $k))))))
    ;; the third layer of cells is the first above the floor
    (if (i32.lt_u (local.get $c) (i32.mul (local.get $sz) (i32.const 3))) (then (local.set $a (i32.shl (local.get $to) (i32.const 2)))
      (loop $each (i32.store offset=0x1d240 (local.get $a) (i32.add (i32.load offset=0x1d240 (local.get $a)) (f32.lt (f32.load offset=0x214008 (i32.shl (local.get $j) (i32.const 4))) (f32.const 2.8)))) (br_if $each (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $k))))))
    (local.set $s (i32.add (local.get $s) (i32.const 16))) (br $take)))
  ;; a piece stays fast to the floor while enough of it stands there
  (local.set $b (i32.const 25)) (local.set $m (i32.const 0xa580))
  (loop $foot
    (if (i32.load offset=244 (local.get $m)) (then (local.set $a (i32.ge_s (i32.load offset=0x1d240 (i32.shl (local.get $b) (i32.const 2))) (i32.const 12))) (i32.store offset=244 (local.get $m) (local.get $a)) (i32.store offset=228 (local.get $m) (local.get $a))))
    (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $foot (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 64))))
  ;; and each cell at work goes by the name that most of its parcels have now
  (call $part_votes (local.get $nc) (local.get $last)) (call $part_rest))
