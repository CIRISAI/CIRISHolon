;; =====================================================================================================
;; 90_reads.wat -- tier S8a, what the host reads.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Five readings for the page and the gate. For the picture each parcel is put into eight bytes: where it is, what
;;   it is, how warm it is, how much air it has and how full its place is. The others are the heat that the books
;;   cannot explain, which is 0, a free name for new ice, any number of the state, and the place of any array.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): the page draws and judges by these readings, and the gate finds its
;;   way by them. The gate P2 holds w_at and w_num to the map, P3 holds the picture's bytes and the numbers of every
;;   record, and P5 holds w_owed to a sum of its own.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly. w_owed
;;   adds up what every holder has, takes off what the books say came, and finds 0.
;;
;; SPEC.    briefs/SPLASH.md, B7; the records and the books of B4.
;; REFEREE. holon-splash-ref/src/flow.rs, `Splash::look`; state.rs, `Splash::owed`; ice.rs, `Splash::free_label`;
;;   wasm.rs, `w_num`. Bit for bit. w_at keeps the order of `w_at` there, and its places are those of map8a.mjs.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: look (0x604780), 8 bytes a parcel: x, y and z in 1/512 of a cell, two bytes each, and then two bytes,
;;   from the low bit up: 2 bits the kind, 0 water, 1 ice of a piece, 2 steam, 3 loose ice; 5 bits the warmth; 5 bits
;;   the air; 4 bits how full its place is.
;;   Reads: px, pv, ph, pt, pk, pl, hq, mv, books, and the numbers of the state from 0x400 to 0x4a0.
;;   Working room, 0x1d000 to 0x1d160: w_at lays the places of the 86 arrays there, four bytes each, and two times 0.
;;
;; CALLS.     $mover (10_sums.wat); $free_label (62_crack.wat).
;; CALLED BY. none: the host calls them.
;; EXPORTS.   w_look, w_owed, w_free, w_num, w_at.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (r_for_z, warmth, owed_no_steam, owed_all_things, look_fullness).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   A reading changes nothing of the state. It writes the picture's bytes or the working room and no more.
;;   w_num and w_at keep the referee's order. v0 is number 22 and sz 23, though v0 stands after ppc in the memory.
;;   w_num knows 39 numbers and w_at 86 arrays, and any other number gives 0. Numbers 14, 15, 22, 27 to 30 and 34 to
;;   38 are f32, 16 is the f64 clock, and 18, the die, has no sign.
;;   The picture's warmth, air and fullness are held to their ends first and then cut to whole numbers.
;;   Four parcels go at once, and the last four can reach past the last parcel. look has room for them, since 98,304
;;   is a multiple of four, and nobody reads them.
;;   w_owed counts a thing only while it is there, with the heat it has gathered for steam.
;;
;; CONSTANTS. 512 parts of a cell: a place is under 126 cells and fits 16 bits. 200 K and 31/220 for a kelvin: the
;;   warmth runs from 200 to 420 K in 31 steps. 31: the most of 5 bits. 12: a full place, and 15 the most of 4 bits.
;; =====================================================================================================

;; what the picture and the game read of a parcel, at 0x604780: its place in 1/512 cell, and its kind, warmth, air and fullness in one
;; number. Four parcels at a time; the last four can reach past the last parcel, where nobody looks. How many
(func (export "w_look") (result i32) (local $n i32) (local $i i32) (local $q i32) (local $a v128) (local $b v128) (local $c v128) (local $d v128) (local $ice v128) (local $w v128)
  (local.set $n (i32.load (i32.const 0x400)))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (local.set $q (i32.shl (local.get $i) (i32.const 4)))
    (local.set $a (v128.load offset=0x214000 (local.get $q))) (local.set $b (v128.load offset=0x214010 (local.get $q))) (local.set $c (v128.load offset=0x214020 (local.get $q))) (local.set $d (v128.load offset=0x214030 (local.get $q)))
    ;; ice is 1, and slush 3; steam 2; water 0
    (local.set $ice (i8x16.eq (v128.and (v128.load32_zero offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 0 0 0 0 0 0 0 0 0 0 0 0)) (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2)))
    (local.set $w (v128.or (v128.and (local.get $ice) (v128.or (v128.const i8x16 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1) (v128.and (i8x16.eq (v128.load32_zero offset=0x5ec640 (local.get $i)) (v128.const i64x2 0 0)) (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2))))
      (v128.and (i8x16.eq (v128.and (v128.load32_zero offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 0 0 0 0 0 0 0 0 0 0 0 0)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2))))
    (local.set $w (i32x4.extend_low_i16x8_u (i16x8.extend_low_i8x16_u (local.get $w))))
    ;; the warmth, 200 to 420 K in 31 steps
    (local.set $w (v128.or (local.get $w) (i32x4.shl (i32x4.trunc_sat_f32x4_s (f32x4.pmin (f32x4.pmax (f32x4.mul (f32x4.sub (v128.load offset=0x5743c0 (i32.shl (local.get $i) (i32.const 2))) (v128.const f32x4 200 200 200 200))
      (v128.const f32x4 0x1.2094f2p-3 0x1.2094f2p-3 0x1.2094f2p-3 0x1.2094f2p-3)) (v128.const f32x4 0 0 0 0)) (v128.const f32x4 31 31 31 31))) (i32.const 2))))
    ;; the air
    (local.set $w (v128.or (local.get $w) (i32x4.shl (i32x4.trunc_sat_f32x4_s (f32x4.pmin (f32x4.pmax (f32x4.mul (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
      (i8x16.shuffle 12 13 14 15 28 29 30 31 12 13 14 15 28 29 30 31 (local.get $a) (local.get $b)) (i8x16.shuffle 12 13 14 15 28 29 30 31 12 13 14 15 28 29 30 31 (local.get $c) (local.get $d))) (v128.const f32x4 31 31 31 31)) (v128.const f32x4 0 0 0 0)) (v128.const f32x4 31 31 31 31))) (i32.const 7))))
    ;; how full its place is
    (local.set $w (v128.or (local.get $w) (i32x4.shl (i32x4.trunc_sat_f32x4_s (f32x4.pmin (f32x4.pmax (f32x4.mul (v128.load32_lane offset=0x39417c 3 (local.get $q) (v128.load32_lane offset=0x39416c 2 (local.get $q) (v128.load32_lane offset=0x39415c 1 (local.get $q) (v128.load32_zero offset=0x39414c (local.get $q)))))
      (v128.const f32x4 12 12 12 12)) (v128.const f32x4 0 0 0 0)) (v128.const f32x4 15 15 15 15))) (i32.const 12))))
    ;; the places: at most 126 cells, so that 1/512 of one fits in 16 bits
    (local.set $a (i16x8.narrow_i32x4_u (i32x4.trunc_sat_f32x4_s (f32x4.mul (local.get $a) (v128.const f32x4 512 512 512 0))) (i32x4.trunc_sat_f32x4_s (f32x4.mul (local.get $b) (v128.const f32x4 512 512 512 0)))))
    (local.set $c (i16x8.narrow_i32x4_u (i32x4.trunc_sat_f32x4_s (f32x4.mul (local.get $c) (v128.const f32x4 512 512 512 0))) (i32x4.trunc_sat_f32x4_s (f32x4.mul (local.get $d) (v128.const f32x4 512 512 512 0)))))
    (local.set $q (i32.shl (local.get $i) (i32.const 3)))
    (v128.store offset=0x604780 (local.get $q) (v128.or (local.get $a) (i64x2.shl (i64x2.extend_low_i32x4_u (local.get $w)) (i32.const 48)))) (v128.store offset=0x604790 (local.get $q) (v128.or (local.get $c) (i64x2.shl (i64x2.extend_high_i32x4_u (local.get $w)) (i32.const 48))))
    (local.set $i (i32.add (local.get $i) (i32.const 4))) (br $next)))
  (local.get $n))
;; all the heat there is, in the parcels, waiting in the cells and in the things, less all that came, a fire's too (S8b): zero. Whole numbers may be added in any order
(func (export "w_owed") (result i64) (local $s v128) (local $u v128) (local $i i32) (local $n i32) (local $m i32) (local $h i64)
  (local.set $n (i32.shl (i32.load (i32.const 0x400)) (i32.const 2))) (local.set $m (i32.and (local.get $n) (i32.const -32)))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $m)))
    (local.set $s (i64x2.add (local.get $s) (i64x2.add (v128.load32x2_s offset=0x514280 (local.get $i)) (v128.load32x2_s offset=0x514288 (local.get $i)))))
    (local.set $u (i64x2.add (local.get $u) (i64x2.add (v128.load32x2_s offset=0x514290 (local.get $i)) (v128.load32x2_s offset=0x514298 (local.get $i)))))
    (local.set $i (i32.add (local.get $i) (i32.const 32))) (br $next)))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n))) (local.set $h (i64.add (local.get $h) (i64.load32_s offset=0x514280 (local.get $i)))) (local.set $i (i32.add (local.get $i) (i32.const 4))) (br $next)))
  (local.set $i (i32.const 0)) (local.set $n (i32.shl (i32.load (i32.const 0x460)) (i32.const 3)))
  (loop $cells (local.set $s (i64x2.add (local.get $s) (v128.load offset=0x1355b80 (local.get $i)))) (local.set $u (i64x2.add (local.get $u) (v128.load offset=0x1355b90 (local.get $i)))) (br_if $cells (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 32))) (local.get $n))))
  (local.set $s (i64x2.add (local.get $s) (local.get $u))) (local.set $m (call $mover (i32.const 1)))
  (loop $things (if (i32.load offset=224 (local.get $m)) (then (local.set $h (i64.add (local.get $h) (i64.add (i64.load offset=208 (local.get $m)) (i64.load offset=216 (local.get $m))))))) (br_if $things (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xa580))))
  (i64.sub (i64.add (local.get $h) (i64.add (i64x2.extract_lane 0 (local.get $s)) (i64x2.extract_lane 1 (local.get $s))))
    (i64.sub (i64.sub (i64.add (i64.add (i64.add (i64.load (i32.const 0x580)) (i64.load (i32.const 0x5a0))) (i64.load (i32.const 0x598))) (i64.load (i32.const 0x5d0))) (i64.load (i32.const 0x590))) (i64.load (i32.const 0x588)))))
;; a name no piece of ice has, or 0
(func (export "w_free") (result i32) (call $free_label))
;; a number of the state, in the referee's order: v0 comes before sz. Another $k: 0
(func (export "w_num") (param $k i32) (result f64) (local $at i32)
  (if (i32.gt_u (local.get $k) (i32.const 38)) (then (return (f64.const 0)))) (if (i32.eq (local.get $k) (i32.const 16)) (then (return (f64.load (i32.const 0x440)))))
  (local.set $at (i32.add (i32.const 0x400) (i32.shl (i32.add (local.get $k) (i32.and (i32.gt_u (local.get $k) (i32.const 16)) (i32.gt_u (i32.sub (local.get $k) (i32.const 23)) (i32.const 3)))) (i32.const 2)))) (if (i32.eq (local.get $k) (i32.const 22)) (then (local.set $at (i32.const 0x46c))))
  ;; the fractions are 14, 15, 22, 27 to 30 and 34 to 38; the die has no sign
  (if (i64.ne (i64.and (i64.shr_u (i64.const 0x7c7840c000) (i64.extend_i32_u (local.get $k))) (i64.const 1)) (i64.const 0)) (then (return (f64.promote_f32 (f32.load (local.get $at))))))
  (if (i32.eq (local.get $k) (i32.const 18)) (then (return (f64.convert_i32_u (i32.load (local.get $at)))))) (f64.convert_i32_s (i32.load (local.get $at))))
;; where array $k lies: the list is written out in the working room, four arrays at a time. Another $k: 0
(func (export "w_at") (param $k i32) (result i32)
  (if (i32.ge_u (local.get $k) (i32.const 86)) (then (return (i32.const 0))))
  ;; the parcels: px pv ph pt pk pl. The cells: fu fv fw cc, wu wv ww wc, gu gv gw wn, su sv sw iu iv iw
  (v128.store (i32.const 0x1d000) (v128.const i32x4 0x214000 0x394140 0x514280 0x5743c0)) (v128.store (i32.const 0x1d010) (v128.const i32x4 0x5d4500 0x5ec640 0xed57c0 0x1055900)) (v128.store (i32.const 0x1d020) (v128.const i32x4 0x11d5a40 0xbd5680 0x2e58600 0x2f18740))
  (v128.store (i32.const 0x1d030) (v128.const i32x4 0x2fd8880 0x30989c0 0x3158b00 0x3218c40)) (v128.store (i32.const 0x1d040) (v128.const i32x4 0x32d8d80 0xab5040 0x1655e00 0x1715f40)) (v128.store (i32.const 0x1d050) (v128.const i32x4 0x17d6080 0x3398ec0 0x3459000 0x3519140))
  ;; ty lc ln nm, kx ky kz ax ay az dg di, p e, ma mb mc du vu, hq hs cn, ts ex up un
  (v128.store (i32.const 0x1d060) (v128.const i32x4 0xae5180 0xb152c0 0xb45400 0xb75540)) (v128.store (i32.const 0x1d070) (v128.const i32x4 0x18961c0 0x1956300 0x1a16440 0x1ad6580)) (v128.store (i32.const 0x1d080) (v128.const i32x4 0x1b966c0 0x1c56800 0x1d16940 0x1dd6a80))
  (v128.store (i32.const 0x1d090) (v128.const i32x4 0x1e96bc0 0x1f56d00 0x2317340 0x23d7480)) (v128.store (i32.const 0x1d0a0) (v128.const i32x4 0x24975c0 0x2557700 0x2617840 0x26d7980)) (v128.store (i32.const 0x1d0b0) (v128.const i32x4 0x2797ac0 0x2857c00 0x2917d40 0x29d7e80))
  (v128.store (i32.const 0x1d0c0) (v128.const i32x4 0x2a97fc0 0x2b58100 0x2c18240 0x2cd8380)) (v128.store (i32.const 0x1d0d0) (v128.const i32x4 0x2d984c0 0x1355b80 0x36993c0 0x3759500)) (v128.store (i32.const 0x1d0e0) (v128.const i32x4 0x35d9280 0x14d5cc0 0x3819640 0x38d9780))
  ;; rl rr al ar, rows blocks jv ji, hits pairs blows mv, world tools law books, look shapes r z, s q ul ur, hl hr
  (v128.store (i32.const 0x1d0f0) (v128.const i32x4 0x24000 0x28000 0x2c000 0x30000)) (v128.store (i32.const 0x1d100) (v128.const i32x4 0x44000 0x64000 0x114000 0x94000)) (v128.store (i32.const 0x1d110) (v128.const i32x4 0x10000 0x1a000 0xc00 0x8000))
  (v128.store (i32.const 0x1d120) (v128.const i32x4 0x900 0x600 0x4c0 0x580)) (v128.store (i32.const 0x1d130) (v128.const i32x4 0x604780 0xe000 0x2016e40 0x20d6f80)) (v128.store (i32.const 0x1d140) (v128.const i32x4 0x21970c0 0x2257200 0x34000 0x38000)) (v128.store (i32.const 0x1d150) (v128.const i32x4 0x3c000 0x40000 0 0))
  (i32.load offset=0x1d000 (i32.shl (local.get $k) (i32.const 2))))
