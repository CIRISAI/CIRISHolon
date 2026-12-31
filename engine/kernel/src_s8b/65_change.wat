;; =====================================================================================================
;; 65_change.wat -- tier S8a, call 15, water, ice and steam turn into one another.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Water that has lost enough heat turns to ice, and ice that has gained enough turns to water. Water that holds the
;;   heat of boiling turns to steam, and steam that has lost most of it turns to water. Parcels of one cell that
;;   cannot boil alone pay together for one of them, once they hold enough. New ice joins the ice beside it or the
;;   piece of a cold spot. On a cold thing it makes a piece that holds the thing, and else it is loose.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): a cold spot freezes the pool, ice melts, and a hot thing boils the
;;   water at its skin. The gate P3 holds its bits and P4 what it changed; P5 finds no heat owed after it.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly.
;;   $change_boil hands heat from a cell's parcels to the one that boils, $change_bubble from a thing to a parcel.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 15; of B3 laws 5, 24, 31, 32, and 6, 8, 10, 11 in the numbers made of them.
;; REFEREE. holon-splash-ref/src/heat.rs, `Splash::change`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: pk, pl, ph; the fourth number of px, which is a bubble's room for steam and 0 for new ice and new water;
;;   ex, what the parcels of a cell hold over the boil, and then, under 0, what the others have to pay; of a thing
;;   what it has gathered (216), its fizz (252) and the piece that holds it (236); of a piece its parcels (240), and
;;   of a new one the whole record.
;;   Reads: px, lc, nm, hl, hr, tools, shapes, mv, law; n, nx, ny, nz, sz, lm, lv, hb, hot, frame.
;;   Working room, 0x1d000 to 0x20020, used where hot is 1:
;;     0x1d000 to 0x20000 a bit for each parcel that waits for the rest of its cell, two bytes for sixteen parcels
;;     0x20000 how far apart two cells are along x, y, z in bytes of ex, and a 0, as f32; 0x20010 2^23, four f32
;;
;; CALLS.     $xyz, $cell, $dot3, $mover, $gap (10_sums.wat); $name, $crack_blank (62_crack.wat).
;; CALLED BY. 99_calls.wat: $c_change.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (two_left, pays_all, tool_reach, bank_grows, last_thing_bank,
;;            last_tool_names, last_thing_piece, near_lane, near_last_four, two_pay, held_wall_freezes, two_cold,
;;            no_name_left, cold_of_none, past_the_last).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   It works with call 14, where the count of steps is even. If hot is 1 the boil goes over all parcels. Then one
;;   pass goes over all. Most stay what they are: sixteen are looked at together, and those with something to do are
;;   taken one by one, in their order. The sixteen can reach past the last parcel, and the bits there are cut off.
;;   In a cell that boils together the first of those that wait goes, and those after it pay in their order until the
;;   debt is paid. ex stays as that leaves it, and the gate holds it.
;;   A name is looked for in the cell, then at -x +x -y +y -z +z, at the tools and at the two things of the cell, and
;;   the first found is taken. lc is not written: new ice names no cell in this call. A thing takes ice when it is
;;   there, free to move and colder than law 5, and has a heat for a kelvin (200) over 0. The first on it makes the
;;   piece, by the lowest free name. Where no name is free the next thing is asked; with none left the ice is loose.
;;   What a thing has gathered goes to the parcels at its skin in their order: each gets all that it lacks for steam,
;;   or nothing. Which parcels are taken goes by the most that any thing has gathered, so each is tested again in its
;;   turn. One gone as steam is not paid for by a second thing.
;;   A tenth of lm is cut to a whole number before it is taken nine times.
;;
;; CONSTANTS. 10 and 9: ice that lacks under a tenth of the heat of melting is water, water that lacks over nine
;;   tenths is ice. 3: steam with under a third of the heat of boiling past the boil is water. 1.5: a tool names ice
;;   where the distance squared is under 1.5 times its reach squared. 0.8 cells: how far from its skin a thing freezes
;;   and boils. 0x7fffffff: the most that 32 bits hold; a thing that has gathered more counts as that. 2^22 plus a
;;   cell's number, 2^23 plus eight times that: the place in bytes, in an f32's last bits.
;; =====================================================================================================

;; parcel $i goes as steam, with the volume of a bubble
(func $change_steam (param $i i32)
  (i32.store8 offset=0x5d4500 (local.get $i) (i32.const 3)) (f32.store offset=0x21400c (i32.shl (local.get $i) (i32.const 4)) (f32.load (i32.const 0x520))))
;; the most heat that any thing has gathered for steam, up to what 32 bits hold
(func $change_bank (result i32) (local $m i32) (local $x i64) (local $y i64)
  (local.set $m (i32.const 0x8180))
  (loop $next (local.set $y (i64.load offset=216 (local.get $m))) (local.set $x (select (local.get $y) (local.get $x) (i64.gt_s (local.get $y) (local.get $x)))) (br_if $next (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xa580))))
  (select (i32.const 0x7fffffff) (i32.wrap_i64 (local.get $x)) (i64.gt_s (local.get $x) (i64.const 0x7fffffff))))

;; the things in the cells of sixteen parcels from $i on, all in one: nought if none of them is near any
(func $change_near (param $i i32) (result i32) (local $e i32) (local $two i32) (local $a v128) (local $b v128) (local $c v128) (local $d v128) (local $x v128)
  (local.set $i (i32.shl (local.get $i) (i32.const 4))) (local.set $e (i32.add (local.get $i) (i32.const 256)))
  (loop $four
    (local.set $a (v128.load offset=0x214000 (local.get $i))) (local.set $b (v128.load offset=0x214010 (local.get $i))) (local.set $c (v128.load offset=0x214020 (local.get $i))) (local.set $d (v128.load offset=0x214030 (local.get $i)))
    (local.set $x (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a) (local.get $b))) (local.set $a (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a) (local.get $b)))
    (local.set $b (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $c) (local.get $d))) (local.set $c (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $c) (local.get $d)))
    ;; a cell's place in bytes, two a cell: whole numbers below 2^22, added to 2^22, lie one bit up in the number's last 23
    (local.set $x (f32x4.add (v128.const f32x4 0x1p22 0x1p22 0x1p22 0x1p22) (f32x4.add (f32x4.add
      (f32x4.trunc (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $b)))
      (f32x4.mul (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x450))) (f32x4.trunc (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $b)))))
      (f32x4.mul (f32x4.convert_i32x4_s (v128.load32_splat (i32.const 0x45c))) (f32x4.trunc (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $c)))))))
    (local.set $x (v128.and (local.get $x) (v128.const i32x4 0x7fffff 0x7fffff 0x7fffff 0x7fffff)))
    (local.set $two (i32.or (i32.or (i32.or (local.get $two) (i32.load16_u offset=0xb75540 (i32x4.extract_lane 0 (local.get $x)))) (i32.load16_u offset=0xb75540 (i32x4.extract_lane 1 (local.get $x))))
      (i32.or (i32.load16_u offset=0xb75540 (i32x4.extract_lane 2 (local.get $x))) (i32.load16_u offset=0xb75540 (i32x4.extract_lane 3 (local.get $x))))))
    (br_if $four (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 64))) (local.get $e))))
  (local.get $two))

;; more than water can hold. A parcel that holds enough goes by itself; else a cell boils when what its parcels hold above
;; the boil makes a whole parcel of steam: the first of them goes, the others pay, each after the other. A bit for each parcel
;; that waits stands at 0x1d000, sixteen to a short
(func $change_boil
  (local $i i32) (local $j i32) (local $n i32) (local $r i32) (local $o i32) (local $p i32) (local $e i32) (local $h i32) (local $c i32) (local $end i32) (local $nx i32) (local $hb i32) (local $lv i32) (local $k i32) (local $wait i32) (local $some i32) (local $q i64) (local $g i64) (local $most i64)
  (local $x v128) (local $mark v128) (local $row v128) (local $full v128)
  (local.set $n (i32.load (i32.const 0x400))) (local.set $hb (i32.load (i32.const 0x488))) (local.set $lv (i32.load (i32.const 0x484))) (local.set $most (i64.extend_i32_s (local.get $lv))) (local.set $nx (i32.load (i32.const 0x450))) (local.set $end (i32.mul (i32.load (i32.const 0x454)) (i32.load (i32.const 0x458))))
  (loop $rows
    (if (v128.any_true (v128.load offset=0x40000 (local.get $r))) (then (loop $one
        (if (local.tee $h (i32.load8_u offset=0x40000 (local.get $r))) (then
          (local.set $p (i32.shl (i32.add (local.get $o) (i32.load8_u offset=0x3c000 (local.get $r))) (i32.const 3))) (local.set $e (i32.shl (i32.add (local.get $o) (local.get $h)) (i32.const 3)))
          (loop $wipe (v128.store offset=0x14d5cc0 (local.get $p) (v128.const i64x2 0 0)) (v128.store offset=0x14d5cd0 (local.get $p) (v128.const i64x2 0 0)) (br_if $wipe (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $e))))))
        (local.set $o (i32.add (local.get $o) (local.get $nx)))
        (br_if $one (i32.and (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $end)) (i32.ne (i32.and (local.get $r) (i32.const 15)) (i32.const 0))))))
      (else (local.set $r (i32.add (local.get $r) (i32.const 16))) (local.set $o (i32.add (local.get $o) (i32.shl (local.get $nx) (i32.const 4)))))) ;; sixteen rows without heat
    (br_if $rows (i32.lt_u (local.get $r) (local.get $end))))
  ;; a cell's place in bytes, eight a cell, by columns, rows and floors: whole numbers under 2^23, that added to 2^23 stand in its last 23 bits
  (v128.store (i32.const 0x20000) (f32x4.mul (v128.const f32x4 8 8 8 0) (f32x4.replace_lane 2 (f32x4.replace_lane 1 (v128.const f32x4 1 0 0 0) (f32.convert_i32_s (local.get $nx))) (f32.convert_i32_s (i32.load (i32.const 0x45c))))))
  (v128.store (i32.const 0x20010) (v128.const f32x4 0x1p23 0x1p23 0x1p23 0x1p23)) (local.set $row (v128.load (i32.const 0x20000))) (local.set $full (v128.load (i32.const 0x20010))) (local.set $mark (v128.load32_splat (i32.const 0x488)))
  (loop $all
    (local.set $o (i32.shl (local.get $i) (i32.const 2)))
    (local.set $wait (i8x16.bitmask (v128.andnot (i8x16.narrow_i16x8_s
        (i16x8.narrow_i32x4_s (i32x4.gt_s (v128.load offset=0x514280 (local.get $o)) (local.get $mark)) (i32x4.gt_s (v128.load offset=0x514290 (local.get $o)) (local.get $mark)))
        (i16x8.narrow_i32x4_s (i32x4.gt_s (v128.load offset=0x5142a0 (local.get $o)) (local.get $mark)) (i32x4.gt_s (v128.load offset=0x5142b0 (local.get $o)) (local.get $mark))))
      (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)))))
    (if (i32.lt_s (local.tee $k (i32.sub (local.get $n) (local.get $i))) (i32.const 16)) (then (local.set $wait (i32.and (local.get $wait) (i32.sub (i32.shl (i32.const 1) (local.get $k)) (i32.const 1))))))
    (if (local.tee $k (local.get $wait)) (then (loop $one
      (local.set $j (i32.add (local.get $i) (i32.ctz (local.get $k)))) (local.set $h (i32.sub (i32.load offset=0x514280 (i32.shl (local.get $j) (i32.const 2))) (local.get $hb)))
      (if (i32.ge_s (local.get $h) (local.get $lv)) (then (i32.store8 offset=0x5ec640 (local.get $j) (i32.const 0)) (call $change_steam (local.get $j)) (local.set $wait (i32.xor (local.get $wait) (i32.and (local.get $k) (i32.sub (i32.const 0) (local.get $k))))))
        (else
          (local.set $x (f32x4.mul (f32x4.trunc (v128.load offset=0x214000 (i32.shl (local.get $j) (i32.const 4)))) (local.get $row)))
          (local.set $c (i32.and (i32.const 0x7fffff) (i32x4.extract_lane 0 (f32x4.add (local.get $full) (f32x4.add (f32x4.add (local.get $x) (i8x16.shuffle 4 5 6 7 4 5 6 7 8 9 10 11 8 9 10 11 (local.get $x) (local.get $x))) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $x) (local.get $x)))))))
          (i64.store offset=0x14d5cc0 (local.get $c) (local.tee $q (i64.add (i64.load offset=0x14d5cc0 (local.get $c)) (i64.extend_i32_s (local.get $h))))) (local.set $some (i32.or (local.get $some) (i64.ge_s (local.get $q) (local.get $most))))))
      (br_if $one (local.tee $k (i32.and (local.get $k) (i32.sub (local.get $k) (i32.const 1))))))))
    (i32.store16 offset=0x1d000 (i32.shr_u (local.get $i) (i32.const 3)) (local.get $wait))
    (br_if $all (i32.lt_s (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $n))))
  (if (i32.eqz (local.get $some)) (then (return))) (local.set $i (i32.const 0))
  (loop $again
    (if (local.tee $k (i32.load16_u offset=0x1d000 (i32.shr_u (local.get $i) (i32.const 3)))) (then (loop $one
      (local.set $j (i32.add (local.get $i) (i32.ctz (local.get $k)))) (local.set $x (f32x4.mul (f32x4.trunc (v128.load offset=0x214000 (i32.shl (local.get $j) (i32.const 4)))) (local.get $row)))
      (local.set $c (i32.and (i32.const 0x7fffff) (i32x4.extract_lane 0 (f32x4.add (local.get $full) (f32x4.add (f32x4.add (local.get $x) (i8x16.shuffle 4 5 6 7 4 5 6 7 8 9 10 11 8 9 10 11 (local.get $x) (local.get $x))) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $x) (local.get $x)))))))
      (local.set $q (i64.load offset=0x14d5cc0 (local.get $c))) (local.set $o (i32.shl (local.get $j) (i32.const 2)))
      (if (i64.ge_s (local.get $q) (local.get $most)) (then
          (i64.store offset=0x14d5cc0 (local.get $c) (i64.sub (i64.extend_i32_s (i32.sub (i32.load offset=0x514280 (local.get $o)) (local.get $hb))) (local.get $most)))
          (i32.store offset=0x514280 (local.get $o) (i32.add (local.get $hb) (local.get $lv))) (i32.store8 offset=0x5ec640 (local.get $j) (i32.const 0)) (call $change_steam (local.get $j)))
        (else (if (i64.lt_s (local.get $q) (i64.const 0)) (then
          (local.set $h (i32.load offset=0x514280 (local.get $o))) (local.set $g (i64.extend_i32_s (i32.sub (local.get $h) (local.get $hb))))
          (local.set $g (select (i64.sub (i64.const 0) (local.get $q)) (local.get $g) (i64.gt_s (local.get $g) (i64.sub (i64.const 0) (local.get $q)))))
          (i32.store offset=0x514280 (local.get $o) (i32.sub (local.get $h) (i32.wrap_i64 (local.get $g)))) (i64.store offset=0x14d5cc0 (local.get $c) (i64.add (local.get $q) (local.get $g)))))))
      (br_if $one (local.tee $k (i32.and (local.get $k) (i32.sub (local.get $k) (i32.const 1))))))))
    (br_if $again (i32.lt_s (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $n)))))

;; parcel $i of water freezes: on to the ice in its cell, or in a cell beside; else to what is held near; else to a cold thing
;; at whose skin it is, and the first of it is a piece that holds the thing; else it is slush
(func $change_freeze (param $i i32) (local $st i32) (local $x v128) (local $d v128) (local $c i32) (local $l i32) (local $nx i32) (local $sz i32) (local $t i32) (local $b i32) (local $two i32) (local $m i32)
  (local.set $x (call $xyz (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4))))) (local.set $c (call $cell (local.get $x))) (local.set $nx (i32.load (i32.const 0x450))) (local.set $sz (i32.load (i32.const 0x45c)))
  (local.set $st (i32.shr_u (i32.load8_u offset=0x5d4500 (local.get $i)) (i32.const 2)))
  (block $named
    (br_if $named (local.tee $l (i32.load8_u offset=0xb152c0 (local.get $c))))
    (br_if $named (local.tee $l (i32.load8_u offset=0xb152bf (local.get $c)))) (br_if $named (local.tee $l (i32.load8_u offset=0xb152c1 (local.get $c))))
    (br_if $named (local.tee $l (i32.load8_u offset=0xb152c0 (i32.sub (local.get $c) (local.get $nx))))) (br_if $named (local.tee $l (i32.load8_u offset=0xb152c0 (i32.add (local.get $c) (local.get $nx)))))
    (br_if $named (local.tee $l (i32.load8_u offset=0xb152c0 (i32.sub (local.get $c) (local.get $sz))))) (br_if $named (local.tee $l (i32.load8_u offset=0xb152c0 (i32.add (local.get $c) (local.get $sz)))))
    (local.set $t (i32.const 0x600))
    (loop $tools
      (if (i32.load offset=28 (local.get $t)) (then
        (local.set $d (f32x4.sub (local.get $x) (v128.load (local.get $t))))
        (if (f32.lt (call $dot3 (local.get $d) (local.get $d)) (f32.mul (f32.mul (f32.load offset=12 (local.get $t)) (f32.load offset=12 (local.get $t))) (f32.const 1.5))) (then (local.set $l (i32.load offset=28 (local.get $t))) (br $named)))))
      (br_if $tools (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 32))) (i32.const 0x680))))
    (local.set $two (i32.load16_u offset=0xb75540 (i32.shl (local.get $c) (i32.const 1))))
    (loop $things
      (if (local.tee $b (i32.and (local.get $two) (i32.const 255))) (then
        (local.set $m (call $mover (local.get $b)))
        (if (i32.and (i32.and (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0)) (i32.eqz (i32.load offset=228 (local.get $m)))) (f32.gt (f32.load offset=200 (local.get $m)) (f32.const 0))) (then
          (if (f32.lt (f32.demote_f64 (f64.div (f64.convert_i64_s (i64.load offset=208 (local.get $m))) (f64.promote_f32 (f32.load offset=200 (local.get $m))))) (f32.load offset=20 (call $row (local.get $st)))) (then
            (if (f32.le (call $gap (local.get $b) (local.get $x)) (f32.const 0.8)) (then
              (local.set $l (i32.load offset=236 (local.get $m)))
              (if (i32.lt_u (local.get $l) (i32.const 25)) (then (local.set $l (call $name (i32.const 0) (i32.const 0))) (if (local.get $l) (then (i32.store offset=236 (local.get $m) (local.get $l))))))
              (br_if $named (local.get $l))))))))))
      (br_if $things (local.tee $two (i32.shr_u (local.get $two) (i32.const 8))))))
  (if (local.get $l) (then
    (local.set $m (call $mover (local.get $l)))
    (if (i32.eqz (i32.load offset=224 (local.get $m))) (then
      (call $crack_blank (local.get $m)) (i32.store offset=224 (local.get $m) (i32.const 1)) (i32.store offset=236 (local.get $m) (local.get $l)) (i32.store offset=232 (local.get $m) (local.get $st)) (f32.store offset=192 (local.get $m) (f32.load offset=56 (call $row (local.get $st)))) (f32.store offset=196 (local.get $m) (f32.load offset=60 (call $row (local.get $st))))))
    (i32.store offset=240 (local.get $m) (i32.add (i32.load offset=240 (local.get $m)) (i32.const 1)))))
  (i32.store8 offset=0x5d4500 (local.get $i) (i32.or (i32.const 2) (i32.shl (local.get $st) (i32.const 2)))) (i32.store8 offset=0x5ec640 (local.get $i) (local.get $l)) (f32.store offset=0x21400c (i32.shl (local.get $i) (i32.const 4)) (f32.const 0)))

;; parcel $i of water that is near the things $two, the first in the low byte, goes as steam if it is at the skin of one that
;; has gathered enough for it
(func $change_bubble (param $i i32) (param $two i32) (local $b i32) (local $m i32) (local $want i32)
  (local.set $want (i32.sub (i32.add (i32.load (i32.const 0x488)) (i32.load (i32.const 0x484))) (i32.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2)))))
  (loop $things
    (local.set $b (i32.and (local.get $two) (i32.const 255))) (local.set $m (call $mover (local.get $b)))
    (if (i64.ge_s (i64.load offset=216 (local.get $m)) (i64.extend_i32_s (local.get $want))) (then
      (if (f32.le (call $gap (local.get $b) (call $xyz (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4))))) (f32.const 0.8)) (then
        (i64.store offset=216 (local.get $m) (i64.sub (i64.load offset=216 (local.get $m)) (i64.extend_i32_s (local.get $want)))) (f32.store offset=252 (local.get $m) (f32.add (f32.load offset=252 (local.get $m)) (f32.const 1)))
        (i32.store offset=0x514280 (i32.shl (local.get $i) (i32.const 2)) (i32.add (i32.load (i32.const 0x488)) (i32.load (i32.const 0x484)))) (call $change_steam (local.get $i)) (return)))))
    (br_if $things (local.tee $two (i32.shr_u (local.get $two) (i32.const 8))))))

;; ---- S8b: the same call for a world with another stuff than water (0x4a0 or 0x4a4 is set): each parcel by its own stuff's row, one
;; at a time, in the order of holon-stuff-ref/src/heat.rs, `change`; and the fire.
;; the row of parcel $i's stuff if it is no gas and holds more than its liquid can, else 0
(func $any_over (param $i i32) (result i32) (local $k i32) (local $d i32)
  (local.set $k (i32.load8_u offset=0x5d4500 (local.get $i))) (local.set $d (call $row (i32.shr_u (local.get $k) (i32.const 2))))
  (select (local.get $d) (i32.const 0) (i32.and (i32.ne (i32.and (local.get $k) (i32.const 3)) (i32.const 3)) (i32.gt_s (i32.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2))) (i32.load offset=32 (local.get $d))))))
;; parcel $i goes as gas of its stuff, loose, with the volume of a bubble
(func $any_gas (param $i i32)
  (i32.store8 offset=0x5d4500 (local.get $i) (i32.or (i32.load8_u offset=0x5d4500 (local.get $i)) (i32.const 3))) (i32.store8 offset=0x5ec640 (local.get $i) (i32.const 0)) (f32.store offset=0x21400c (i32.shl (local.get $i) (i32.const 4)) (f32.load (i32.const 0x520))))
(func $any_boil (local $i i32) (local $n i32) (local $r i32) (local $nr i32) (local $nx i32) (local $c i32) (local $e i32) (local $d i32) (local $o i32) (local $own i32) (local $hb i32) (local $lv i32) (local $q i64) (local $g i64)
  (local.set $nx (i32.load (i32.const 0x450))) (local.set $nr (i32.mul (i32.load (i32.const 0x454)) (i32.load (i32.const 0x458)))) (local.set $n (i32.load (i32.const 0x400)))
  (loop $rows
    (if (i32.load8_u offset=0x40000 (local.get $r)) (then
      (local.set $c (i32.add (i32.mul (local.get $nx) (local.get $r)) (i32.load8_u offset=0x3c000 (local.get $r)))) (local.set $e (i32.add (i32.mul (local.get $nx) (local.get $r)) (i32.load8_u offset=0x40000 (local.get $r))))
      (block $done (loop $cells (br_if $done (i32.ge_u (local.get $c) (local.get $e))) (i64.store offset=0x14d5cc0 (i32.shl (local.get $c) (i32.const 3)) (i64.const 0)) (local.set $c (i32.add (local.get $c) (i32.const 1))) (br $cells)))))
    (br_if $rows (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $nr))))
  ;; one that holds enough goes by itself; the others lay what they hold over the boil in their cell
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (if (local.tee $d (call $any_over (local.get $i))) (then
      (local.set $own (i32.sub (i32.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2))) (i32.load offset=32 (local.get $d))))
      (if (i32.ge_s (local.get $own) (i32.load offset=28 (local.get $d))) (then (call $any_gas (local.get $i)))
        (else (local.set $c (i32.shl (call $cell (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4)))) (i32.const 3))) (i64.store offset=0x14d5cc0 (local.get $c) (i64.add (i64.load offset=0x14d5cc0 (local.get $c)) (i64.extend_i32_s (local.get $own))))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $next)))
  ;; a cell that holds a whole parcel of gas: its first goes, and what that one lacked is owed
  (local.set $i (i32.const 0))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (if (local.tee $d (call $any_over (local.get $i))) (then
      (local.set $o (i32.shl (local.get $i) (i32.const 2))) (local.set $hb (i32.load offset=32 (local.get $d))) (local.set $lv (i32.load offset=28 (local.get $d)))
      (local.set $c (i32.shl (call $cell (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4)))) (i32.const 3)))
      (if (i64.ge_s (i64.load offset=0x14d5cc0 (local.get $c)) (i64.extend_i32_s (local.get $lv))) (then
        (i64.store offset=0x14d5cc0 (local.get $c) (i64.sub (i64.const 0) (i64.extend_i32_s (i32.sub (local.get $lv) (i32.sub (i32.load offset=0x514280 (local.get $o)) (local.get $hb))))))
        (i32.store offset=0x514280 (local.get $o) (i32.add (local.get $hb) (local.get $lv))) (call $any_gas (local.get $i))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $next)))
  ;; the others of that cell pay it, each after the other
  (local.set $i (i32.const 0))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (if (local.tee $d (call $any_over (local.get $i))) (then
      (local.set $o (i32.shl (local.get $i) (i32.const 2))) (local.set $c (i32.shl (call $cell (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4)))) (i32.const 3)))
      (if (i64.lt_s (local.tee $q (i64.load offset=0x14d5cc0 (local.get $c))) (i64.const 0)) (then
        (local.set $g (i64.extend_i32_s (i32.sub (i32.load offset=0x514280 (local.get $o)) (i32.load offset=32 (local.get $d)))))
        (local.set $g (select (local.get $g) (i64.sub (i64.const 0) (local.get $q)) (i64.lt_s (local.get $g) (i64.sub (i64.const 0) (local.get $q)))))
        (i32.store offset=0x514280 (local.get $o) (i32.sub (i32.load offset=0x514280 (local.get $o)) (i32.wrap_i64 (local.get $g)))) (i64.store offset=0x14d5cc0 (local.get $c) (i64.add (local.get $q) (local.get $g)))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $next))))
;; every parcel: gas that drops, liquid that sets or, of water, goes as steam at a hot skin, solid that melts
(func $any_each (local $i i32) (local $n i32) (local $k i32) (local $d i32) (local $h i32) (local $thaw i32) (local $two i32)
  (local.set $n (i32.load (i32.const 0x400)))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (local.set $k (i32.load8_u offset=0x5d4500 (local.get $i))) (local.set $d (call $row (i32.shr_u (local.get $k) (i32.const 2)))) (local.set $h (i32.load offset=0x514280 (i32.shl (local.get $i) (i32.const 2))))
    (local.set $thaw (i32.sub (i32.const 0) (i32.div_s (i32.load offset=24 (local.get $d)) (i32.const 10))))
    (block $parcel
      (if (i32.eq (i32.and (local.get $k) (i32.const 3)) (i32.const 3)) (then
        (if (i32.lt_s (local.get $h) (i32.add (i32.load offset=32 (local.get $d)) (i32.div_s (i32.load offset=28 (local.get $d)) (i32.const 3)))) (then
          (i32.store8 offset=0x5d4500 (local.get $i) (i32.or (i32.and (local.get $k) (i32.const 0xfc)) (i32.const 1))) (f32.store offset=0x21400c (i32.shl (local.get $i) (i32.const 4)) (f32.const 0))))
        (br $parcel)))
      (if (i32.eq (i32.and (local.get $k) (i32.const 3)) (i32.const 1)) (then
        (if (i32.lt_s (local.get $h) (i32.mul (local.get $thaw) (i32.const 9))) (then (call $change_freeze (local.get $i)) (br $parcel)))
        (br_if $parcel (i32.ne (local.get $k) (i32.const 1)))
        (if (local.tee $two (i32.load16_u offset=0xb75540 (i32.shl (call $cell (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4)))) (i32.const 1)))) (then (call $change_bubble (local.get $i) (local.get $two))))
        (br $parcel)))
      (if (i32.gt_s (local.get $h) (local.get $thaw)) (then
        (i32.store8 offset=0x5d4500 (local.get $i) (i32.or (i32.and (local.get $k) (i32.const 0xfc)) (i32.const 1))) (i32.store8 offset=0x5ec640 (local.get $i) (i32.const 0)) (f32.store offset=0x21400c (i32.shl (local.get $i) (i32.const 4)) (f32.const 0)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $next))))
;; fire: a parcel of a stuff that burns, at its kindling heat or over it, in a cell with an open side, goes at its stuff's pace by
;; the die. The share of its fire's heat that stays is the cell's (hq), and the books count it (0x5d0) and the parcel (0x5d8)
(func $any_fire (param $dt f32) (local $i i32) (local $k i32) (local $d i32) (local $c i32) (local $some i32)
  (loop $stuffs (local.set $some (i32.or (local.get $some) (i32.eqz (f32.le (f32.load offset=36 (call $row (local.get $i))) (f32.const 0))))) (br_if $stuffs (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 16))))
  (if (i32.eqz (local.get $some)) (then (return))) (local.set $dt (f32.add (local.get $dt) (local.get $dt))) (local.set $i (i32.const 0))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (i32.load (i32.const 0x400))))
    (block $stays
      (local.set $k (i32.load8_u offset=0x5d4500 (local.get $i))) (local.set $d (call $row (i32.shr_u (local.get $k) (i32.const 2))))
      (br_if $stays (f32.le (f32.load offset=36 (local.get $d)) (f32.const 0))) (br_if $stays (i32.eq (i32.and (local.get $k) (i32.const 3)) (i32.const 3)))
      (br_if $stays (f32.lt (f32.load offset=0x5743c0 (i32.shl (local.get $i) (i32.const 2))) (f32.load offset=36 (local.get $d))))
      (local.set $c (call $cell (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4))))) (br_if $stays (i32.eqz (i32.load offset=0x3a60140 (i32.shl (local.get $c) (i32.const 2)))))
      (br_if $stays (f32.ge (call $rnd) (f32.mul (f32.load offset=44 (local.get $d)) (local.get $dt))))
      (i64.store offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3)) (i64.add (i64.load offset=0x1355b80 (i32.shl (local.get $c) (i32.const 3))) (i64.extend_i32_s (i32.load offset=40 (local.get $d)))))
      (i64.store (i32.const 0x5d0) (i64.add (i64.load (i32.const 0x5d0)) (i64.extend_i32_s (i32.load offset=40 (local.get $d))))) (i64.store (i32.const 0x5d8) (i64.add (i64.load (i32.const 0x5d8)) (i64.const 1)))
      (call $take (local.get $i)) (br $next))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $next))))

;; call 15, on the steps of call 14: first the cells that boil, then every parcel. Sixteen are looked at together, and
;; the ones with something to do are taken one by one: water that freezes or boils, steam that drops, ice that melts
(func $c_change (param $dt f32)
  (local $n i32) (local $i i32) (local $j i32) (local $o i32) (local $k i32) (local $two i32) (local $froze i32)
  (local $a v128) (local $b v128) (local $c v128) (local $d v128) (local $kind v128) (local $cold v128) (local $thaw v128) (local $drop v128) (local $full v128) (local $gathered v128) (local $water v128) (local $steam v128)
  (if (i32.and (i32.load (i32.const 0x448)) (i32.const 1)) (then (return)))
  (if (i32.or (i32.load (i32.const 0x4a0)) (i32.load (i32.const 0x4a4))) (then (if (i32.load (i32.const 0x428)) (then (call $any_boil))) (call $any_each) (call $any_fire (local.get $dt)) (return)))
  (if (i32.load (i32.const 0x428)) (then (call $change_boil)))
  (local.set $n (i32.load (i32.const 0x400))) (if (i32.eqz (local.get $n)) (then (return)))
  (local.set $j (i32.sub (i32.const 0) (i32.div_s (i32.load (i32.const 0x480)) (i32.const 10)))) (local.set $thaw (i32x4.splat (local.get $j))) (local.set $froze (i32.mul (local.get $j) (i32.const 9))) (local.set $cold (i32x4.splat (local.get $froze)))
  (local.set $drop (i32x4.splat (i32.add (i32.load (i32.const 0x488)) (i32.div_s (i32.load (i32.const 0x484)) (i32.const 3))))) (local.set $full (i32x4.splat (i32.add (i32.load (i32.const 0x488)) (i32.load (i32.const 0x484))))) (local.set $gathered (i32x4.splat (call $change_bank)))
  (loop $next
    (local.set $o (i32.shl (local.get $i) (i32.const 2))) (local.set $kind (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3))) (local.set $water (i8x16.eq (local.get $kind) (v128.const i8x16 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1)))
    (local.set $a (v128.load offset=0x514280 (local.get $o))) (local.set $b (v128.load offset=0x514290 (local.get $o))) (local.set $c (v128.load offset=0x5142a0 (local.get $o))) (local.set $d (v128.load offset=0x5142b0 (local.get $o)))
    (block $done
      ;; all water, none cold enough to freeze, and no thing has gathered what one of them wants for steam: on
      (br_if $done (i32.and (i32.eq (i8x16.bitmask (local.get $water)) (i32.const 0xffff)) (i32.eqz (i32x4.bitmask (v128.or (i32x4.lt_s (i32x4.min_s (i32x4.min_s (local.get $a) (local.get $b)) (i32x4.min_s (local.get $c) (local.get $d))) (local.get $cold))
        (i32x4.le_s (i32x4.min_s (i32x4.min_s (i32x4.sub (local.get $full) (local.get $a)) (i32x4.sub (local.get $full) (local.get $b))) (i32x4.min_s (i32x4.sub (local.get $full) (local.get $c)) (i32x4.sub (local.get $full) (local.get $d)))) (local.get $gathered)))))))
      ;; all ice, none warm enough to melt: on
      (br_if $done (i32.and (i32.eq (i8x16.bitmask (i8x16.eq (local.get $kind) (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2))) (i32.const 0xffff)) (i32.eqz (i32x4.bitmask (i32x4.gt_s (i32x4.max_s (i32x4.max_s (local.get $a) (local.get $b)) (i32x4.max_s (local.get $c) (local.get $d))) (local.get $thaw))))))
      ;; else a bit for each that has something to do: water that freezes, steam that drops, ice that melts
      (local.set $steam (i8x16.eq (local.get $kind) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)))
      (local.set $k (i8x16.bitmask (v128.or (v128.or
          (v128.and (local.get $water) (i8x16.narrow_i16x8_s (i16x8.narrow_i32x4_s (i32x4.lt_s (local.get $a) (local.get $cold)) (i32x4.lt_s (local.get $b) (local.get $cold))) (i16x8.narrow_i32x4_s (i32x4.lt_s (local.get $c) (local.get $cold)) (i32x4.lt_s (local.get $d) (local.get $cold)))))
          (v128.and (local.get $steam) (i8x16.narrow_i16x8_s (i16x8.narrow_i32x4_s (i32x4.lt_s (local.get $a) (local.get $drop)) (i32x4.lt_s (local.get $b) (local.get $drop))) (i16x8.narrow_i32x4_s (i32x4.lt_s (local.get $c) (local.get $drop)) (i32x4.lt_s (local.get $d) (local.get $drop))))))
          (v128.andnot (i8x16.narrow_i16x8_s (i16x8.narrow_i32x4_s (i32x4.gt_s (local.get $a) (local.get $thaw)) (i32x4.gt_s (local.get $b) (local.get $thaw))) (i16x8.narrow_i32x4_s (i32x4.gt_s (local.get $c) (local.get $thaw)) (i32x4.gt_s (local.get $d) (local.get $thaw)))) (v128.or (local.get $water) (local.get $steam))))))
      ;; and water for which a thing has gathered enough, if any of the sixteen is near a thing
      (local.set $j (i8x16.bitmask (v128.and (local.get $water) (i8x16.narrow_i16x8_s
        (i16x8.narrow_i32x4_s (i32x4.le_s (i32x4.sub (local.get $full) (local.get $a)) (local.get $gathered)) (i32x4.le_s (i32x4.sub (local.get $full) (local.get $b)) (local.get $gathered)))
        (i16x8.narrow_i32x4_s (i32x4.le_s (i32x4.sub (local.get $full) (local.get $c)) (local.get $gathered)) (i32x4.le_s (i32x4.sub (local.get $full) (local.get $d)) (local.get $gathered)))))))
      (if (local.get $j) (then (if (call $change_near (local.get $i)) (then (local.set $k (i32.or (local.get $k) (local.get $j)))))))
      (if (i32.lt_s (local.tee $j (i32.sub (local.get $n) (local.get $i))) (i32.const 16)) (then (local.set $k (i32.and (local.get $k) (i32.sub (i32.shl (i32.const 1) (local.get $j)) (i32.const 1))))))
      (br_if $done (i32.eqz (local.get $k)))
      (loop $one
        (local.set $j (i32.add (local.get $i) (i32.ctz (local.get $k))))
        (if (i32.eq (i32.and (i32.load8_u offset=0x5d4500 (local.get $j)) (i32.const 3)) (i32.const 1)) (then
            (if (i32.lt_s (i32.load offset=0x514280 (i32.shl (local.get $j) (i32.const 2))) (local.get $froze)) (then (call $change_freeze (local.get $j)))
              (else (if (local.tee $two (i32.load16_u offset=0xb75540 (i32.shl (call $cell (v128.load offset=0x214000 (i32.shl (local.get $j) (i32.const 4)))) (i32.const 1)))) (then
                (call $change_bubble (local.get $j) (local.get $two)) (local.set $gathered (i32x4.splat (call $change_bank))))))))
          (else ;; steam turned to water, or ice that melts
            (if (i32.ne (i32.and (i32.load8_u offset=0x5d4500 (local.get $j)) (i32.const 3)) (i32.const 3)) (then (i32.store8 offset=0x5ec640 (local.get $j) (i32.const 0))))
            (i32.store8 offset=0x5d4500 (local.get $j) (i32.const 1)) (f32.store offset=0x21400c (i32.shl (local.get $j) (i32.const 4)) (f32.const 0))))
        (br_if $one (local.tee $k (i32.and (local.get $k) (i32.sub (local.get $k) (i32.const 1)))))))
    (br_if $next (i32.lt_s (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $n)))))
