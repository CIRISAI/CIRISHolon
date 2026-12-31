;; =====================================================================================================
;; 20_setup.wat -- tier S8a, the calls that lay a world and change it.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Before water can move, a world has to be laid: its size, its closed sides, what stands in it, the water and the
;;   ice, and which way things fall. These calls do that. Later they reach in: a thing is put in, turned, held or
;;   pushed, water is poured in or let out, a spot is named that heats or cools. No time passes in them. Other calls
;;   share four small ones: the heat of a temperature, the temperature of a heat, a parcel comes, a parcel goes.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): the host lays and changes a world by these calls. The gate P3 holds
;;   the bits, P4 what $take did, P5 the books, P6 that each f32 is a number, P7 a world begun again, P8 the refusals.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly. So
;;   $put_books, $take, w_drain, w_heat and w_lose enter parcels and heat in the books.
;;
;; SPEC.    briefs/SPLASH.md, B5; B1 (sums, die), B2 (sizes, sides), B3 (law), B4 (records, temperature), B7 (books).
;; REFEREE. holon-splash-ref/src/state.rs, `Splash::new` to `Splash::drop_thing`; src/heat.rs, `Splash::pour`,
;;          `Splash::drain`; src/body.rs, `Splash::shove`; src/wasm.rs, `w_world`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: w_begin all the numbers, law, books, tools, world, mv, shapes, rl to hr, wn to un; w_law law, ici to hb;
;;   w_pull gs, pull0 to pull3, gu to gw (the pull); w_world world, nworld; w_part shapes; w_lay wu to wc (the solid
;;   share of faces and middles), wn (1 near a still solid, 2 more behind a wall), gu to gw; w_tool tools; those for
;;   parcels n, px to pl, books, mv, rng, un (ice in a cell); for things mv, books, pv. Reads: the places, 0x780 on.
;;   Working room of w_lay, 0x1d000 to 0x1e5ff. Four bytes a cell along x: 0x1d000 whether it is behind a wall, as a
;;   mask, 0x1d200 whether it or the one before is, 0x1d400 what the walls leave open of its middle. The same along y
;;   from 0x1d600, along z from 0x1dc00. Still solids, 32 bytes each: 0x1e200 near the layer, 0x1e400 near the row.
;;   Working room of w_fill, 0x1d000 to 0x1d9ff. 16 bytes each: 0x1d000 a cell's places, eight at most. 32 bytes each:
;;   0x1d100 the brush's parts near the layer, 0x1d200 near the row; 0x1d300 and 0x1d500 the same of still solids. 16
;;   bytes each: 0x1d700 the things (mover, x, square of the reach), 0x1d880 those near the row (what is left of it).
;;
;; CALLS.     $clamp, $xyz, $mover, $mx, $tent, $cell, $len3, $dot3, $rnd3, $world_gap, $turn, $cross3, $scale3, $tab
;;            (10_sums.wat).
;; CALLED BY. 45_carry.wat: $take; 63_puffs.wat: $take.
;; EXPORTS.   w_begin, w_law, w_pull, w_world, w_part, w_lay, w_fill, w_put, w_pour, w_drain, w_thing, w_anchor,
;;            w_heat, w_turn, w_drive, w_lose, w_shove, w_tool.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (nan_in_a_lane, kept_tools, anchored_thing, nan_is_inside,
;;            first_world, gone_parcel, begin_last_array, lay_round_first, fill_row_end, pull_away, shove_spin,
;;            drain_passes_over, lay_one_side, coldest, side_laid, old_brush, by_two, last_law, driven_ice,
;;            name_of_a_spot, any_kind, any_name, named_water, fill_first, heat_on_ice, heat_nobody, world_goes,
;;            water_in_the_way, born_of_nothing, wrong_twins, fills_no_world, refused_wipes).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   A mover, law, shape, part or tool past the last, an unknown kind of parcel or a name that its kind does not have
;;   stops a call before it writes, as in the referee. A wrong size gives 0, no room -1, a place outside -2. w_fill
;;   goes by layers, rows, cells and places, and with a jitter throws the die for x, y, z of each place in the brush,
;;   parcel or none. w_pour throws for each one asked for. $lay_gaps and $haul_row keep the order of $part_gap and
;;   $pull_at. Lists of what is near leave out only what changes no bit. $take fills the hole with the last parcel:
;;   its caller looks there again.
;;
;; CONSTANTS. 20 and 2000 K: the coldest and hottest in $enth. 256: heat is in 1/256 J/kg. In cells: 0.25 and 0.315 a
;;   parcel's radius, eight or four a cell; 0.25 and 0.75 its places along an axis; 0.5 less the gap: a face's share;
;;   2.01 the least way from a new parcel to an end, 0.1 to a still solid (w_fill, w_pour), 0.15 to a thing (w_fill);
;;   2.5 what wn calls near; 1.01, 4e-6 and 128 (rounding): from there on faces are bare or covered whole.
;;   $fill_things: 1.7321 the root of three, 1.01 and 0.05 slack, 1e-6 the least scale, 2e-3 a turn's square off one.
;;   4e7 J/kg/s: a tool's most. -98 cells/s^2: the first pull. 0x2545f491: the first die. 0x40000000: no row has a
;;   twin. 3, 0.25: Newton's slope. 1, 0.12: size and rounding of shapes 0 and 1. 1e9, 1e-3, 2^-24: as in 10_sums.wat.
;; =====================================================================================================

;; ---- heat
;; the row of stuff $s: what a step reads of it, 128 bytes from 0x1400 on
(func $row (param $s i32) (result i32) (i32.add (i32.const 0x1400) (i32.shl (local.get $s) (i32.const 7))))
;; the heat of a parcel of stuff $s at $t kelvin, held between 20 and the hottest of the law
(func $enth (param $t f32) (param $s i32) (result i32) (local $d i32) (local $m f32) (local $b f32) (local $hu f32)
  (local.set $d (call $row (local.get $s))) (local.set $hu (f32.load (i32.const 0x548)))
  (local.set $t (call $clamp (local.get $t) (f32.const 20) (f32.load (i32.const 0x54c)))) (local.set $m (f32.load offset=20 (local.get $d))) (local.set $b (f32.load offset=88 (local.get $d)))
  (if (f32.lt (local.get $t) (local.get $m)) (then
    (return (i32.sub (i32.trunc_sat_f32_s (f32.mul (f32.mul (f32.sub (local.get $t) (local.get $m)) (f32.load offset=92 (local.get $d))) (local.get $hu))) (i32.load offset=24 (local.get $d))))))
  (if (f32.le (local.get $t) (local.get $b)) (then (return (i32.trunc_sat_f32_s (f32.mul (f32.mul (f32.sub (local.get $t) (local.get $m)) (f32.load offset=96 (local.get $d))) (local.get $hu))))))
  (i32.add (i32.add (i32.load offset=32 (local.get $d)) (i32.load offset=28 (local.get $d))) (i32.trunc_sat_f32_s (f32.mul (f32.mul (f32.sub (local.get $t) (local.get $b)) (f32.load offset=100 (local.get $d))) (local.get $hu)))))
;; the temperature of a parcel of stuff $s that holds $h: three slopes and two flats, added
(func $temp (param $h i32) (param $s i32) (result f32) (local $d i32) (local $a i32) (local $b i32) (local $c i32) (local $hb i32)
  (local.set $d (call $row (local.get $s))) (local.set $hb (i32.load offset=32 (local.get $d)))
  (local.set $a (i32.add (local.get $h) (i32.load offset=24 (local.get $d)))) (local.set $a (select (local.get $a) (i32.const 0) (i32.lt_s (local.get $a) (i32.const 0))))
  (local.set $b (select (local.get $h) (i32.const 0) (i32.gt_s (local.get $h) (i32.const 0)))) (local.set $b (select (local.get $b) (local.get $hb) (i32.lt_s (local.get $b) (local.get $hb))))
  (local.set $c (i32.sub (i32.sub (local.get $h) (local.get $hb)) (i32.load offset=28 (local.get $d)))) (local.set $c (select (local.get $c) (i32.const 0) (i32.gt_s (local.get $c) (i32.const 0))))
  (f32.add (f32.add (f32.add (f32.load offset=20 (local.get $d)) (f32.mul (f32.convert_i32_s (local.get $a)) (f32.load offset=8 (local.get $d)))) (f32.mul (f32.convert_i32_s (local.get $b)) (f32.load offset=12 (local.get $d)))) (f32.mul (f32.convert_i32_s (local.get $c)) (f32.load offset=16 (local.get $d)))))

;; ---- one parcel more, one less
;; parcel $n is written: place and speed with their last lanes, heat, temperature, kind and label
(func $put_at (param $n i32) (param $x v128) (param $v v128) (param $h i32) (param $t f32) (param $kind i32) (param $label i32) (local $q i32) (local $d i32)
  (local.set $q (i32.shl (local.get $n) (i32.const 4))) (local.set $d (i32.shl (local.get $n) (i32.const 2)))
  (v128.store offset=0x214000 (local.get $q) (local.get $x)) (v128.store offset=0x394140 (local.get $q) (local.get $v))
  (i32.store offset=0x514280 (local.get $d) (local.get $h)) (f32.store offset=0x5743c0 (local.get $d) (local.get $t))
  (i32.store8 offset=0x5d4500 (local.get $n) (local.get $kind)) (if (i32.shr_u (local.get $kind) (i32.const 2)) (then (i32.store (i32.const 0x4a0) (i32.const 1)))) (i32.store8 offset=0x5ec640 (local.get $n) (local.get $label)))
;; whether a place, its last lane zero, is inside: 2.01 from the ends
(func $put_in (param $x v128) (result i32)
  (i32x4.all_true (v128.and (f32x4.ge (local.get $x) (v128.const f32x4 2.01 2.01 2.01 0)) (f32x4.le (local.get $x) (f32x4.sub (f32x4.convert_i32x4_s (v128.load (i32.const 0x450))) (v128.const f32x4 2.01 2.01 2.01 0))))))
;; what $k new parcels bring to the books, $h each; and those with a label are of that piece, which starts with the first of them
(func $put_books (param $k i32) (param $h i32) (param $label i32) (param $s i32) (local $m i32)
  (i64.store (i32.const 0x580) (i64.add (i64.load (i32.const 0x580)) (i64.mul (i64.extend_i32_s (local.get $h)) (i64.extend_i32_s (local.get $k)))))
  (i64.store (i32.const 0x5a8) (i64.add (i64.load (i32.const 0x5a8)) (i64.extend_i32_s (local.get $k))))
  (if (i32.eqz (local.get $label)) (then (return)))
  (local.set $m (call $mover (local.get $label)))
  (if (i32.eqz (i32.load offset=224 (local.get $m))) (then
    (call $begin_empty (local.get $m)) (i32.store offset=224 (local.get $m) (i32.const 1)) (i32.store offset=236 (local.get $m) (local.get $label))
    (i32.store offset=232 (local.get $m) (local.get $s))
    (f32.store offset=192 (local.get $m) (f32.load offset=56 (call $row (local.get $s)))) (f32.store offset=196 (local.get $m) (f32.load offset=60 (call $row (local.get $s))))))
  (i32.store offset=240 (local.get $m) (i32.add (i32.load offset=240 (local.get $m)) (local.get $k))))
;; a kind is its state, liquid 1, solid 2 or gas 3, and four times its stuff, 0 to 15, with water 0. Ice of a piece has its name, 25 to 63, and all else the name 0. What is neither stops the call
;; before it writes
(func $known (param $kind i32) (param $label i32)
  (if (i32.ge_u (local.get $kind) (i32.const 64)) (then (unreachable))) (local.set $kind (i32.and (local.get $kind) (i32.const 3)))
  (if (i32.eqz (select (i32.and (i32.eq (local.get $kind) (i32.const 2)) (i32.lt_u (i32.sub (local.get $label) (i32.const 25)) (i32.const 39))) (i32.lt_u (i32.sub (local.get $kind) (i32.const 1)) (i32.const 3)) (local.get $label))) (then (unreachable))))
;; one more parcel, at $x with the speed $v and the temperature $t: its number. -1: there is no room. -2: the place is outside
(func $put (param $kind i32) (param $label i32) (param $x v128) (param $v v128) (param $t f32) (result i32) (local $n i32) (local $h i32)
  (call $known (local.get $kind) (local.get $label)) (local.set $n (i32.load (i32.const 0x400))) (if (i32.ge_s (local.get $n) (i32.const 98304)) (then (return (i32.const -1))))
  (local.set $x (call $xyz (local.get $x))) (if (i32.eqz (call $put_in (local.get $x))) (then (return (i32.const -2))))
  (local.set $h (call $enth (local.get $t) (i32.shr_u (local.get $kind) (i32.const 2))))
  (call $put_at (local.get $n) (local.get $x) (f32x4.replace_lane 3 (local.get $v) (f32.const 1)) (local.get $h) (call $temp (local.get $h) (i32.shr_u (local.get $kind) (i32.const 2))) (local.get $kind) (local.get $label))
  (i32.store (i32.const 0x400) (i32.add (local.get $n) (i32.const 1))) (call $put_books (i32.const 1) (local.get $h) (local.get $label) (i32.shr_u (local.get $kind) (i32.const 2)))
  (local.get $n))
;; parcel $i goes: the last one takes its place
(func $take (param $i i32) (local $l i32) (local $q i32) (local $d i32) (local $ql i32) (local $dl i32)
  (local.set $l (i32.sub (i32.load (i32.const 0x400)) (i32.const 1))) (i32.store (i32.const 0x400) (local.get $l))
  (local.set $q (i32.shl (local.get $i) (i32.const 4))) (local.set $d (i32.shl (local.get $i) (i32.const 2))) (local.set $ql (i32.shl (local.get $l) (i32.const 4))) (local.set $dl (i32.shl (local.get $l) (i32.const 2)))
  (i64.store (i32.const 0x588) (i64.add (i64.load (i32.const 0x588)) (i64.load32_s offset=0x514280 (local.get $d))))
  (v128.store offset=0x214000 (local.get $q) (v128.load offset=0x214000 (local.get $ql))) (v128.store offset=0x394140 (local.get $q) (v128.load offset=0x394140 (local.get $ql)))
  (i32.store offset=0x514280 (local.get $d) (i32.load offset=0x514280 (local.get $dl))) (i32.store offset=0x5743c0 (local.get $d) (i32.load offset=0x5743c0 (local.get $dl)))
  (i32.store8 offset=0x5d4500 (local.get $i) (i32.and (i32.load8_u offset=0x5d4500 (local.get $l)) (i32.const 3))) (i32.store8 offset=0x5ec640 (local.get $i) (i32.load8_u offset=0x5ec640 (local.get $l))))

;; ---- a new world
;; zero over $bytes bytes from $at on. Before the first world all of it is zero already ($used is zero): then it is read, and written only
;; where it is not zero after all, so that no memory is taken before it is needed
(func $begin_clear (param $at i32) (param $bytes i32) (param $used i32) (local $end i32)
  (local.set $end (i32.add (local.get $at) (i32.and (local.get $bytes) (i32.const -64))))
  (if (i32.and (i32.eqz (local.get $used)) (i32.lt_u (local.get $at) (local.get $end))) (then
    (loop $more
      (if (v128.any_true (v128.or (v128.or (v128.load (local.get $at)) (v128.load offset=16 (local.get $at))) (v128.or (v128.load offset=32 (local.get $at)) (v128.load offset=48 (local.get $at))))) (then
        (call $begin_wipe (local.get $at) (i32.const 64) (v128.const i64x2 0 0))))
      (br_if $more (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 64))) (local.get $end))))
    (local.set $bytes (i32.and (local.get $bytes) (i32.const 63))) (if (i32.eqz (local.get $bytes)) (then (return)))))
  (call $begin_wipe (local.get $at) (local.get $bytes) (v128.const i64x2 0 0)))
;; $v over $bytes bytes from $at on, sixteen at a time
(func $begin_wipe (param $at i32) (param $bytes i32) (param $v v128) (local $end i32)
  (local.set $end (i32.add (local.get $at) (local.get $bytes))) (loop $more (v128.store (local.get $at) (local.get $v)) (br_if $more (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 16))) (local.get $end)))))
;; a mover that is not there: all zero, and turned by nothing
(func $begin_empty (param $m i32)
  (call $begin_wipe (local.get $m) (i32.const 384) (v128.const i64x2 0 0)) (v128.store offset=48 (local.get $m) (v128.const f32x4 1 0 0 0))
  (v128.store offset=64 (local.get $m) (v128.const f32x4 1 0 0 0)) (v128.store offset=80 (local.get $m) (v128.const f32x4 0 1 0 0)) (v128.store offset=96 (local.get $m) (v128.const f32x4 0 0 1 0)))
;; an empty world of $nx by $ny by $nz cells, on a memory that another world has used: 1. 0: that size is not to be had, and nothing is touched
(func (export "w_begin") (param $nx i32) (param $ny i32) (param $nz i32) (param $closed i32) (param $ppc i32) (result i32) (local $nc i32) (local $nr i32) (local $k i32) (local $at i32) (local $used i32)
  (if (i32.or (i32.or (i32.and (local.get $nx) (i32.const 3)) (i32.gt_u (i32.sub (local.get $nx) (i32.const 8)) (i32.const 120)))
      (i32.or (i32.gt_u (i32.sub (local.get $ny) (i32.const 8)) (i32.const 120)) (i32.gt_u (i32.sub (local.get $nz) (i32.const 8)) (i32.const 120)))) (then (return (i32.const 0))))
  (local.set $nr (i32.mul (local.get $ny) (local.get $nz))) (local.set $nc (i32.mul (local.get $nx) (local.get $nr)))
  (if (i32.or (i32.gt_u (local.get $nc) (i32.const 196608)) (i32.and (i32.ne (local.get $ppc) (i32.const 4)) (i32.ne (local.get $ppc) (i32.const 8)))) (then (return (i32.const 0))))
  ;; the numbers; how many cells the world before had tells whether there was one
  (local.set $used (i32.load (i32.const 0x460))) (call $begin_wipe (i32.const 0x400) (i32.const 160) (v128.const i64x2 0 0)) (i32.store (i32.const 0x44c) (i32.const 0x2545f491))
  (i32.store (i32.const 0x450) (local.get $nx)) (i32.store (i32.const 0x454) (local.get $ny)) (i32.store (i32.const 0x458) (local.get $nz)) (i32.store (i32.const 0x45c) (i32.mul (local.get $nx) (local.get $ny))) (i32.store (i32.const 0x460) (local.get $nc))
  (i32.store (i32.const 0x464) (local.get $closed)) (i32.store (i32.const 0x468) (local.get $ppc)) (f32.store (i32.const 0x46c) (f32.div (f32.const 1) (f32.convert_i32_s (local.get $ppc))))
  (f32.store (i32.const 0x470) (select (f32.const 0.25) (f32.const 0.315) (i32.eq (local.get $ppc) (i32.const 8)))) (f32.store (i32.const 0x498) (f32.const -98))
  ;; the law's own numbers, four at a time, in the order of the referee's `state::law`
  (v128.store (i32.const 0x4c0) (v128.const f32x4 0.97 0.03 80 12)) (v128.store (i32.const 0x4d0) (v128.const f32x4 0.5 273.15 373.12 2050)) (v128.store (i32.const 0x4e0) (v128.const f32x4 4200 2000 333400 2256500))
  (v128.store (i32.const 0x4f0) (v128.const f32x4 1.0905 800 1200 8)) (v128.store (i32.const 0x500) (v128.const f32x4 293 600 4 40000)) (v128.store (i32.const 0x510) (v128.const f32x4 0.7 6 1.2 4e-6))
  (v128.store (i32.const 0x520) (v128.const f32x4 3 9 12 9000)) (v128.store (i32.const 0x530) (v128.const f32x4 260000 0.3 25 0.12)) (v128.store (i32.const 0x540) (v128.const f32x4 0.1 8e-9 256 2000)) (v128.store (i32.const 0x550) (v128.const f32x4 0 0 0 0))
  ;; every stuff starts as water: the law's line makes water's row, and the fifteen others are that row
  (call $law_line) (local.set $k (i32.const 0x1040))
  (loop $stuffs (v128.store (local.get $k) (v128.load (i32.const 0x1000))) (v128.store offset=16 (local.get $k) (v128.load (i32.const 0x1010))) (v128.store offset=32 (local.get $k) (v128.load (i32.const 0x1020))) (v128.store offset=48 (local.get $k) (v128.load (i32.const 0x1030)))
    (br_if $stuffs (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 64))) (i32.const 0x1400))))
  (call $law_line) (local.set $k (i32.const 0)) (call $begin_wipe (i32.const 0x1c00) (i32.const 512) (v128.const i64x2 0 0)) (i32.store (i32.const 0x4a0) (i32.const 0))
  ;; the books, the tools and the still solids; the movers, and the first of them, the world, is there and held
  (call $begin_wipe (i32.const 0x580) (i32.const 96) (v128.const i64x2 0 0)) (call $begin_wipe (i32.const 0x600) (i32.const 128) (v128.const i64x2 0 0)) (call $begin_wipe (i32.const 0x900) (i32.const 512) (v128.const i64x2 0 0))
  (loop $movers (call $begin_empty (call $mover (local.get $k))) (br_if $movers (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 64))))
  (i32.store (i32.const 0x80e0) (i32.const 1)) (i32.store (i32.const 0x80e4) (i32.const 1))
  ;; the shapes: a ball of radius 1, and a box with half sides of 1 and rounded edges
  (call $begin_wipe (i32.const 0xe000) (i32.const 4352) (v128.const i64x2 0 0)) (i32.store (i32.const 0xe000) (i32.const 1)) (f32.store (i32.const 0xe02c) (f32.const 1))
  (i32.store (i32.const 0xe110) (i32.const 1)) (i32.store (i32.const 0xe12c) (i32.const 1)) (v128.store (i32.const 0xe130) (v128.const f32x4 1 1 1 0.12))
  ;; no row is at work: each of the four left ends is 255, each right end 0
  (local.set $at (i32.const 0x24000)) (loop $ends
    (call $begin_wipe (local.get $at) (local.get $nr) (v128.const i64x2 -1 -1)) (call $begin_wipe (i32.add (local.get $at) (i32.const 0x4000)) (local.get $nr) (v128.const i64x2 0 0))
    (br_if $ends (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 0x8000))) (i32.const 0x44000))))
  ;; the cells: four arrays of a byte a cell, one of two, one of sixteen, five of eight and forty-seven of four; those of one kind lie at even distances
  (local.set $at (i32.const 0xab5040)) (loop $ones (call $begin_clear (local.get $at) (local.get $nc) (local.get $used)) (br_if $ones (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 0x30140))) (i32.const 0xb75540))))
  (call $begin_clear (i32.const 0xb75540) (i32.shl (local.get $nc) (i32.const 1)) (local.get $used)) (call $begin_clear (i32.const 0xbd5680) (i32.shl (local.get $nc) (i32.const 4)) (local.get $used))
  (local.set $at (i32.const 0xed57c0)) (loop $eights (call $begin_clear (local.get $at) (i32.shl (local.get $nc) (i32.const 3)) (local.get $used)) (br_if $eights (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 0x180140))) (i32.const 0x1655e00))))
  (loop $fours (call $begin_clear (local.get $at) (i32.shl (local.get $nc) (i32.const 2)) (local.get $used)) (br_if $fours (i32.le_u (local.tee $at (i32.add (local.get $at) (i32.const 0xc0140))) (i32.const 0x38d9780))))
  ;; S8b: the two arrays of call 14 for stuffs
  (call $begin_clear (i32.const 0x39a0000) (i32.shl (local.get $nc) (i32.const 2)) (local.get $used)) (call $begin_clear (i32.const 0x3a60140) (i32.shl (local.get $nc) (i32.const 2)) (local.get $used))
  (i32.const 1))
;; the caloric lines, from the law's numbers and the stuffs' rows. Water's row, at 0x1000, is the law's own; then each stuff's row of
;; sixteen numbers makes what a step reads of it, at 0x1400 and 128 bytes each:
;;   0 weight, 4 the room of its solid over its liquid's, 8 12 16 one over the heat for a kelvin of solid, liquid, gas, 20 melting point,
;;   24 28 32 (i32) the heat of melting, of boiling, and of the liquid at the boil, 36 kindling heat, 40 (i32) the fire's heat that stays,
;;   44 pace, 48 strength, 52 least speed of a break, 56 bounce, 60 grip, 64 68 (i32) the heat at the hottest and at 20 K,
;;   72 to 84 heat for a kelvin by state (none, liquid, solid, gas), 88 boiling point, 92 96 100 heat for a kelvin and unit of solid, liquid, gas
(func $law_line (local $s i32) (local $r i32) (local $d i32) (local $hu f32) (local $w f32) (local $ci f32) (local $cw f32) (local $cs f32)
  (local.set $hu (f32.load (i32.const 0x548)))
  (v128.store (i32.const 0x1000) (v128.const f32x4 1 0 0 0)) (f32.store (i32.const 0x1004) (f32.load (i32.const 0x4dc))) (f32.store (i32.const 0x1008) (f32.load (i32.const 0x4e0))) (f32.store (i32.const 0x100c) (f32.load (i32.const 0x4e4)))
  (f32.store (i32.const 0x1010) (f32.load (i32.const 0x4d4))) (f32.store (i32.const 0x1014) (f32.load (i32.const 0x4d8))) (f32.store (i32.const 0x1018) (f32.load (i32.const 0x4e8))) (f32.store (i32.const 0x101c) (f32.load (i32.const 0x4ec)))
  (v128.store (i32.const 0x1020) (v128.const f32x4 0 0 0 0)) (f32.store (i32.const 0x1030) (f32.load (i32.const 0x50c))) (f32.store (i32.const 0x1034) (f32.load (i32.const 0x538))) (f32.store (i32.const 0x1038) (f32.load (i32.const 0x540))) (f32.store (i32.const 0x103c) (f32.load (i32.const 0x53c)))
  (loop $stuffs
    (local.set $r (i32.add (i32.const 0x1000) (i32.shl (local.get $s) (i32.const 6)))) (local.set $d (call $row (local.get $s))) (local.set $w (f32.load (local.get $r)))
    (local.set $ci (f32.mul (f32.load offset=4 (local.get $r)) (local.get $w))) (local.set $cw (f32.mul (f32.load offset=8 (local.get $r)) (local.get $w))) (local.set $cs (f32.mul (f32.load offset=12 (local.get $r)) (local.get $w)))
    (f32.store (local.get $d) (local.get $w)) (f32.store offset=4 (local.get $d) (select (f32.const 1) (f32.load (i32.const 0x4f0)) (local.get $s)))
    (f32.store offset=8 (local.get $d) (f32.div (f32.const 1) (f32.mul (local.get $ci) (local.get $hu)))) (f32.store offset=12 (local.get $d) (f32.div (f32.const 1) (f32.mul (local.get $cw) (local.get $hu)))) (f32.store offset=16 (local.get $d) (f32.div (f32.const 1) (f32.mul (local.get $cs) (local.get $hu))))
    (f32.store offset=20 (local.get $d) (f32.load offset=16 (local.get $r))) (f32.store offset=88 (local.get $d) (f32.load offset=20 (local.get $r)))
    (i32.store offset=24 (local.get $d) (i32.trunc_sat_f32_s (f32.mul (f32.mul (f32.load offset=24 (local.get $r)) (local.get $w)) (local.get $hu)))) (i32.store offset=28 (local.get $d) (i32.trunc_sat_f32_s (f32.mul (f32.mul (f32.load offset=28 (local.get $r)) (local.get $w)) (local.get $hu))))
    (i32.store offset=32 (local.get $d) (i32.trunc_sat_f32_s (f32.mul (f32.mul (f32.sub (f32.load offset=20 (local.get $r)) (f32.load offset=16 (local.get $r))) (local.get $cw)) (local.get $hu))))
    (f32.store offset=36 (local.get $d) (f32.load offset=32 (local.get $r))) (i32.store offset=40 (local.get $d) (i32.trunc_sat_f32_s (f32.mul (f32.mul (f32.mul (f32.load offset=36 (local.get $r)) (local.get $w)) (f32.load offset=44 (local.get $r))) (local.get $hu))))
    (f32.store offset=44 (local.get $d) (f32.load offset=40 (local.get $r))) (v128.store offset=48 (local.get $d) (v128.load offset=48 (local.get $r)))
    (f32.store offset=72 (local.get $d) (f32.const 0)) (f32.store offset=76 (local.get $d) (f32.mul (local.get $cw) (local.get $hu))) (f32.store offset=80 (local.get $d) (f32.mul (local.get $ci) (local.get $hu))) (f32.store offset=84 (local.get $d) (f32.mul (local.get $cs) (local.get $hu)))
    (f32.store offset=92 (local.get $d) (local.get $ci)) (f32.store offset=96 (local.get $d) (local.get $cw)) (f32.store offset=100 (local.get $d) (local.get $cs))
    (i32.store offset=64 (local.get $d) (call $enth (f32.load (i32.const 0x54c)) (local.get $s))) (i32.store offset=68 (local.get $d) (call $enth (f32.const 20) (local.get $s)))
    (br_if $stuffs (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 16))))
  (i32.store (i32.const 0x4a4) (i32.or (i32.or (f32.ne (local.get $hu) (f32.const 256)) (f32.gt (f32.load (i32.const 0x550)) (f32.const 0))) (f32.gt (f32.load (i32.const 0x558)) (f32.const 0))))
  ;; water's line where S8a's calls read it
  (v128.store (i32.const 0x474) (v128.load (i32.const 0x1408))) (i32.store (i32.const 0x480) (i32.load (i32.const 0x1418))) (i32.store (i32.const 0x484) (i32.load (i32.const 0x141c))) (i32.store (i32.const 0x488) (i32.load (i32.const 0x1420))))
;; number $k of stuff $s, 1 to 15: water's are the law's
(func (export "w_stuff") (param $s i32) (param $k i32) (param $v f32)
  (if (i32.or (i32.ge_u (i32.sub (local.get $s) (i32.const 1)) (i32.const 15)) (i32.ge_u (local.get $k) (i32.const 16))) (then (return)))
  (f32.store offset=0x1000 (i32.add (i32.shl (local.get $s) (i32.const 6)) (i32.shl (local.get $k) (i32.const 2))) (local.get $v)) (call $law_line))
;; number $k of the law
(func (export "w_law") (param $k i32) (param $v f32)
  (if (i32.ge_u (local.get $k) (i32.const 40)) (then (unreachable))) (f32.store offset=0x4c0 (i32.shl (local.get $k) (i32.const 2)) (local.get $v)) (call $law_line))

;; ---- the pull
;; the pull at one kind of face of a row, $bytes bytes of them at $at: the sums of $pull_at for a planet, four faces at a time. The arrow from
;; its middle is $x less the middle's along the row, and beside the row it is the same all along, $yy and $zz its squares. What is stored is
;; the lane along the row where $own is all ones, and $by, beside it, where that is zero. $twin: so many rows before this one lies one as far
;; from the middle on its other side, and what that holds is this row's, times $flip, which is 1 or -1; 0 if there is none yet
(func $haul_row (param $at i32) (param $bytes i32) (param $twin i32) (param $flip v128) (param $x v128) (param $yy v128) (param $zz v128) (param $by v128) (param $own v128)
  (local $end i32) (local $gx v128) (local $big v128) (local $gs v128) (local $far v128) (local $d v128) (local $r v128) (local $in v128) (local $a v128)
  (local.set $end (i32.add (local.get $at) (local.get $bytes)))
  (if (local.get $twin) (then
    (local.set $twin (i32.sub (local.get $at) (i32.mul (local.get $twin) (local.get $bytes))))
    (loop $next (v128.store (local.get $at) (f32x4.mul (v128.load (local.get $twin)) (local.get $flip))) (local.set $twin (i32.add (local.get $twin) (i32.const 16))) (br_if $next (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 16))) (local.get $end)))) (return)))
  (local.set $gx (v128.load32_splat (i32.const 0x490))) (local.set $big (v128.load32_splat (i32.const 0x49c))) (local.set $gs (v128.load32_splat (i32.const 0x48c)))
  (local.set $far (f32x4.mul (f32x4.mul (local.get $gs) (local.get $big)) (local.get $big)))
  (loop $next
    (local.set $d (f32x4.sub (local.get $x) (local.get $gx)))
    (local.set $r (f32x4.pmax (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $d) (local.get $d)) (local.get $yy)) (local.get $zz))) (v128.const f32x4 1e-3 1e-3 1e-3 1e-3)))
    ;; outside the planet it falls with the square of the distance, and inside it grows with the distance
    (local.set $a (f32x4.div (local.get $far) (f32x4.mul (local.get $r) (local.get $r))))
    (if (v128.any_true (local.tee $in (f32x4.lt (local.get $r) (local.get $big)))) (then (local.set $a (v128.bitselect (f32x4.div (f32x4.mul (local.get $gs) (local.get $r)) (local.get $big)) (local.get $a) (local.get $in)))))
    (v128.store (local.get $at) (f32x4.mul (v128.bitselect (local.get $d) (local.get $by) (local.get $own)) (f32x4.div (f32x4.neg (local.get $a)) (local.get $r))))
    (local.set $x (f32x4.add (local.get $x) (v128.const f32x4 4 4 4 4))) (br_if $next (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 16))) (local.get $end)))))
;; the pull at each face: the same everywhere, or to a planet's middle
(func $haul (local $nx i32) (local $ny i32) (local $nz i32) (local $j i32) (local $k i32) (local $c i32) (local $two i32) (local $t i32) (local $y f32) (local $z f32) (local $y0 v128) (local $z0 v128) (local $yy v128) (local $zz v128)
  (if (f32.eq (f32.load (i32.const 0x49c)) (f32.const 0)) (then
    (local.set $c (i32.shl (i32.load (i32.const 0x460)) (i32.const 2)))
    (call $begin_wipe (i32.const 0x3158b00) (local.get $c) (v128.load32_splat (i32.const 0x490))) (call $begin_wipe (i32.const 0x3218c40) (local.get $c) (v128.load32_splat (i32.const 0x494))) (call $begin_wipe (i32.const 0x32d8d80) (local.get $c) (v128.load32_splat (i32.const 0x498))) (return)))
  (local.set $nx (i32.shl (i32.load (i32.const 0x450)) (i32.const 2))) (local.set $ny (i32.load (i32.const 0x454))) (local.set $nz (i32.load (i32.const 0x458)))
  ;; twice the middle's y. If that is a whole number, the rows of a layer lie in twins round the middle; if not, no row has one
  (local.set $y (f32.mul (f32.load (i32.const 0x494)) (f32.const 2))) (local.set $two (select (i32.trunc_sat_f32_s (local.get $y)) (i32.const 0x40000000) (f32.eq (f32.trunc (local.get $y)) (local.get $y))))
  (loop $layers
    (local.set $z (f32.convert_i32_s (local.get $k))) (local.set $z0 (f32x4.splat (f32.sub (local.get $z) (f32.load (i32.const 0x498))))) (local.set $zz (f32x4.splat (f32.sub (f32.add (local.get $z) (f32.const 0.5)) (f32.load (i32.const 0x498))))) (local.set $zz (f32x4.mul (local.get $zz) (local.get $zz))) (local.set $j (i32.const 0))
    (loop $rows
      (local.set $y (f32.convert_i32_s (local.get $j))) (local.set $y0 (f32x4.splat (f32.sub (local.get $y) (f32.load (i32.const 0x494))))) (local.set $yy (f32x4.splat (f32.sub (f32.add (local.get $y) (f32.const 0.5)) (f32.load (i32.const 0x494))))) (local.set $yy (f32x4.mul (local.get $yy) (local.get $yy)))
      ;; the row of faces in y whose twin is $t rows before it; the two others lie half a cell on, and their twins one row farther off
      (local.set $t (i32.sub (i32.shl (local.get $j) (i32.const 1)) (local.get $two)))
      (call $haul_row (i32.add (local.get $c) (i32.const 0x3218c40)) (local.get $nx) (select (local.get $t) (i32.const 0) (i32.lt_u (i32.sub (local.get $t) (i32.const 1)) (local.get $j))) (v128.const f32x4 -1 -1 -1 -1)
        (v128.const f32x4 0.5 1.5 2.5 3.5) (f32x4.mul (local.get $y0) (local.get $y0)) (local.get $zz) (local.get $y0) (v128.const i64x2 0 0))
      (local.set $t (select (i32.add (local.get $t) (i32.const 1)) (i32.const 0) (i32.lt_u (local.get $t) (local.get $j))))
      (call $haul_row (i32.add (local.get $c) (i32.const 0x3158b00)) (local.get $nx) (local.get $t) (v128.const f32x4 1 1 1 1) (v128.const f32x4 0 1 2 3) (local.get $yy) (local.get $zz) (local.get $y0) (v128.const i64x2 -1 -1))
      (call $haul_row (i32.add (local.get $c) (i32.const 0x32d8d80)) (local.get $nx) (local.get $t) (v128.const f32x4 1 1 1 1) (v128.const f32x4 0.5 1.5 2.5 3.5) (local.get $yy) (f32x4.mul (local.get $z0) (local.get $z0)) (local.get $z0) (v128.const i64x2 0 0))
      (local.set $c (i32.add (local.get $c) (local.get $nx))) (br_if $rows (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $ny))))
    (br_if $layers (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $nz)))))
;; the pull, or its middle and the planet's radius; $gs the pull at the planet's skin
(func (export "w_pull") (param $x f32) (param $y f32) (param $z f32) (param $r f32) (param $gs f32)
  (f32.store (i32.const 0x490) (local.get $x)) (f32.store (i32.const 0x494) (local.get $y)) (f32.store (i32.const 0x498) (local.get $z)) (f32.store (i32.const 0x49c) (local.get $r)) (f32.store (i32.const 0x48c) (local.get $gs)) (call $haul))

;; ---- the still world
(func $world_put (param $p i32) (param $kind i32) (param $ax f32) (param $ay f32) (param $az f32) (param $bx f32) (param $by f32) (param $bz f32) (param $r f32)
  (f32.store (local.get $p) (local.get $ax)) (f32.store offset=4 (local.get $p) (local.get $ay)) (f32.store offset=8 (local.get $p) (local.get $az)) (i32.store offset=12 (local.get $p) (local.get $kind))
  (f32.store offset=16 (local.get $p) (local.get $bx)) (f32.store offset=20 (local.get $p) (local.get $by)) (f32.store offset=24 (local.get $p) (local.get $bz)) (f32.store offset=28 (local.get $p) (local.get $r)))
;; one more still solid: how many there are. -1: there is no room
(func (export "w_world") (param $kind i32) (param $ax f32) (param $ay f32) (param $az f32) (param $bx f32) (param $by f32) (param $bz f32) (param $r f32) (result i32) (local $n i32)
  (local.set $n (i32.load (i32.const 0x41c))) (if (i32.ge_u (local.get $n) (i32.const 16)) (then (return (i32.const -1))))
  (call $world_put (i32.add (i32.const 0x900) (i32.shl (local.get $n) (i32.const 5))) (local.get $kind) (local.get $ax) (local.get $ay) (local.get $az) (local.get $bx) (local.get $by) (local.get $bz) (local.get $r))
  (local.set $n (i32.add (local.get $n) (i32.const 1))) (i32.store (i32.const 0x41c) (local.get $n)) (local.get $n))
;; part $k of shape $s, and the last of it
(func (export "w_part") (param $s i32) (param $k i32) (param $kind i32) (param $ax f32) (param $ay f32) (param $az f32) (param $bx f32) (param $by f32) (param $bz f32) (param $r f32)
  (if (i32.or (i32.ge_u (local.get $s) (i32.const 16)) (i32.ge_u (local.get $k) (i32.const 8))) (then (unreachable)))
  (local.set $s (i32.add (i32.const 0xe000) (i32.mul (local.get $s) (i32.const 272)))) (i32.store (local.get $s) (i32.add (local.get $k) (i32.const 1)))
  (call $world_put (i32.add (i32.add (local.get $s) (i32.const 16)) (i32.shl (local.get $k) (i32.const 5))) (local.get $kind) (local.get $ax) (local.get $ay) (local.get $az) (local.get $bx) (local.get $by) (local.get $bz) (local.get $r)))
;; how far four places are from the nearest of the parts from $p to $end: the sums of $part_gap, lane by lane
(func $lay_gaps (param $p i32) (param $end i32) (param $x v128) (param $y v128) (param $z v128) (result v128) (local $g v128) (local $a v128) (local $b v128) (local $c v128) (local $r v128) (local $m v128) (local $k i32)
  (local.set $g (v128.const f32x4 1e9 1e9 1e9 1e9))
  (block $done (loop $part (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (local.set $a (f32x4.sub (local.get $x) (v128.load32_splat (local.get $p)))) (local.set $b (f32x4.sub (local.get $y) (v128.load32_splat offset=4 (local.get $p)))) (local.set $c (f32x4.sub (local.get $z) (v128.load32_splat offset=8 (local.get $p))))
    (local.set $k (i32.load offset=12 (local.get $p))) (local.set $r (v128.load32_splat offset=28 (local.get $p)))
    (if (i32.gt_u (local.get $k) (i32.const 1)) (then
      (local.set $a (f32x4.add (f32x4.add (f32x4.mul (local.get $a) (v128.load32_splat offset=16 (local.get $p))) (f32x4.mul (local.get $b) (v128.load32_splat offset=20 (local.get $p)))) (f32x4.mul (local.get $c) (v128.load32_splat offset=24 (local.get $p))))))
    (else
      (local.set $m (v128.const f32x4 0 0 0 0))
      (if (local.get $k) (then
        (local.set $a (f32x4.add (f32x4.sub (f32x4.abs (local.get $a)) (v128.load32_splat offset=16 (local.get $p))) (local.get $r))) (local.set $b (f32x4.add (f32x4.sub (f32x4.abs (local.get $b)) (v128.load32_splat offset=20 (local.get $p))) (local.get $r)))
        (local.set $c (f32x4.add (f32x4.sub (f32x4.abs (local.get $c)) (v128.load32_splat offset=24 (local.get $p))) (local.get $r)))
        (local.set $m (f32x4.pmin (f32x4.pmax (f32x4.pmax (local.get $a) (local.get $b)) (local.get $c)) (v128.const f32x4 0 0 0 0)))
        (local.set $a (f32x4.pmax (local.get $a) (v128.const f32x4 0 0 0 0))) (local.set $b (f32x4.pmax (local.get $b) (v128.const f32x4 0 0 0 0))) (local.set $c (f32x4.pmax (local.get $c) (v128.const f32x4 0 0 0 0)))))
      (local.set $a (f32x4.sub (f32x4.add (f32x4.sqrt (f32x4.add (f32x4.add (f32x4.mul (local.get $a) (local.get $a)) (f32x4.mul (local.get $b) (local.get $b))) (f32x4.mul (local.get $c) (local.get $c)))) (local.get $m)) (local.get $r)))))
    (local.set $g (f32x4.pmin (local.get $g) (local.get $a))) (local.set $p (i32.add (local.get $p) (i32.const 32))) (br $part)))
  (local.get $g))
;; the parts from $p to $end that can come within $most of a place whose lane $a is anywhere from $lo to $hi are written to $to, in
;; their order: the end of them. No part is nearer than its reach along one axis says, in these same rounded sums, so none is missed
(func $lay_near (param $p i32) (param $end i32) (param $to i32) (param $a i32) (param $lo f32) (param $hi f32) (param $most f32) (result i32) (local $q i32) (local $k i32) (local $m f32) (local $d f32) (local $r f32)
  (block $done (loop $part (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (local.set $q (i32.add (local.get $p) (i32.shl (local.get $a) (i32.const 2)))) (local.set $k (i32.load offset=12 (local.get $p))) (local.set $m (f32.load (local.get $q))) (local.set $r (f32.load offset=28 (local.get $p)))
    (local.set $d (call $mx (call $mx (f32.sub (local.get $lo) (local.get $m)) (f32.sub (local.get $m) (local.get $hi))) (f32.const 0)))
    (if (i32.eq (local.get $k) (i32.const 1)) (then (local.set $d (f32.add (f32.sub (local.get $d) (f32.load offset=16 (local.get $q))) (local.get $r)))))
    (if (i32.or (i32.gt_u (local.get $k) (i32.const 1)) (i32.eqz (f32.gt (f32.sub (local.get $d) (local.get $r)) (local.get $most)))) (then
      (v128.store (local.get $to) (v128.load (local.get $p))) (v128.store offset=16 (local.get $to) (v128.load offset=16 (local.get $p))) (local.set $to (i32.add (local.get $to) (i32.const 32)))))
    (local.set $p (i32.add (local.get $p) (i32.const 32))) (br $part)))
  (local.get $to))
;; one side of the world, $n cells long, shut or not at its two ends. For each cell: whether it lies behind the wall, as a mask, at $at;
;; whether it or the one before it does, 0x200 on; what the walls leave open of its middle, 0x400 on
(func $lay_side (param $at i32) (param $n i32) (param $low i32) (param $high i32) (local $i i32) (local $g i32) (local $b i32) (local $x f32) (local $f f32)
  (loop $next
    (local.set $g (i32.sub (i32.const 0) (i32.or (i32.and (i32.lt_s (local.get $i) (i32.const 2)) (local.get $low)) (i32.and (i32.ge_s (local.get $i) (i32.sub (local.get $n) (i32.const 2))) (local.get $high)))))
    (i32.store (local.get $at) (local.get $g)) (i32.store offset=0x200 (local.get $at) (i32.or (local.get $g) (local.get $b))) (local.set $b (local.get $g))
    (local.set $x (f32.add (f32.convert_i32_s (local.get $i)) (f32.const 0.5))) (local.set $f (f32.const 1))
    (if (local.get $low) (then (local.set $f (f32.sub (f32.const 1) (call $tent (f32.sub (local.get $x) (f32.const 2)))))))
    (if (local.get $high) (then (local.set $f (f32.mul (local.get $f) (f32.sub (f32.const 1) (call $tent (f32.sub (f32.sub (f32.convert_i32_s (local.get $n)) (f32.const 2)) (local.get $x))))))))
    (f32.store offset=0x400 (local.get $at) (local.get $f))
    (local.set $at (i32.add (local.get $at) (i32.const 4))) (br_if $next (i32.lt_s (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))
;; the row of cells from $c on as if there were no still solid. $hu, $hv, $hw: the row's own faces behind a wall; $f: what the other two sides leave open
(func $lay_walls (param $c i32) (param $nx i32) (param $hu i32) (param $hv i32) (param $hw i32) (param $f f32) (local $i i32) (local $at i32) (local $end i32) (local $g v128) (local $u v128) (local $v v128) (local $w v128) (local $o v128)
  (local.set $u (i32x4.splat (local.get $hu))) (local.set $v (i32x4.splat (local.get $hv))) (local.set $w (i32x4.splat (local.get $hw))) (local.set $o (f32x4.splat (local.get $f)))
  (local.set $at (i32.shl (local.get $c) (i32.const 2))) (local.set $end (i32.shl (local.get $nx) (i32.const 2)))
  (loop $next
    (local.set $g (v128.load offset=0x1d000 (local.get $i)))
    (v128.store offset=0x2e58600 (local.get $at) (v128.and (v128.or (v128.load offset=0x1d200 (local.get $i)) (local.get $u)) (v128.const f32x4 1 1 1 1)))
    (v128.store offset=0x2f18740 (local.get $at) (v128.and (v128.or (local.get $g) (local.get $v)) (v128.const f32x4 1 1 1 1))) (v128.store offset=0x2fd8880 (local.get $at) (v128.and (v128.or (local.get $g) (local.get $w)) (v128.const f32x4 1 1 1 1)))
    (v128.store offset=0x30989c0 (local.get $at) (f32x4.sub (v128.const f32x4 1 1 1 1) (f32x4.mul (v128.load offset=0x1d400 (local.get $i)) (local.get $o))))
    (local.set $g (v128.and (v128.or (local.get $g) (local.get $u)) (v128.const i32x4 2 2 2 2)))
    (v128.store32_lane offset=0xab5040 0 (local.get $c) (i8x16.shuffle 0 4 8 12 0 4 8 12 0 4 8 12 0 4 8 12 (local.get $g) (local.get $g)))
    (local.set $c (i32.add (local.get $c) (i32.const 4))) (local.set $at (i32.add (local.get $at) (i32.const 16))) (br_if $next (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $end)))))
;; the solid share of a face from the gaps at four of them
(func $lay_share (param $g v128) (result v128) (f32x4.pmin (f32x4.pmax (f32x4.sub (v128.const f32x4 0.5 0.5 0.5 0.5) (local.get $g)) (v128.const f32x4 0 0 0 0)) (v128.const f32x4 1 1 1 1)))
;; the same row once more with the solids listed at 0x1e400 up to $end. What the middle's gap settles is not worked out again: from $skin
;; on, out or in, the three faces of a cell are bare or covered whole
(func $lay_solids (param $c i32) (param $nx i32) (param $y f32) (param $z f32) (param $hu i32) (param $hv i32) (param $hw i32) (param $fy f32) (param $fz f32) (param $end i32) (param $skin f32)
  (local $i i32) (local $at i32) (local $x v128) (local $m v128) (local $y0 v128) (local $y5 v128) (local $z0 v128) (local $z5 v128) (local $w v128) (local $a v128) (local $t v128) (local $g v128) (local $u v128) (local $v v128) (local $o v128) (local $far v128)
  (local.set $y0 (f32x4.splat (local.get $y))) (local.set $y5 (f32x4.splat (f32.add (local.get $y) (f32.const 0.5)))) (local.set $z0 (f32x4.splat (local.get $z))) (local.set $z5 (f32x4.splat (f32.add (local.get $z) (f32.const 0.5))))
  (local.set $x (v128.const f32x4 0 1 2 3)) (local.set $far (f32x4.splat (call $mx (local.get $skin) (f32.const 2.5)))) (local.set $at (i32.shl (local.get $c) (i32.const 2)))
  (loop $next (block $bare
    (local.set $m (f32x4.add (local.get $x) (v128.const f32x4 0.5 0.5 0.5 0.5))) (local.set $w (call $lay_gaps (i32.const 0x1e400) (local.get $end) (local.get $m) (local.get $y5) (local.get $z5)))
    (br_if $bare (i32x4.all_true (f32x4.ge (local.get $w) (local.get $far))))
    ;; the middle: the tent's share of the solid, then the walls one after another
    (local.set $a (f32x4.abs (local.get $w))) (local.set $t (f32x4.pmax (f32x4.sub (v128.const f32x4 1 1 1 1) (local.get $a)) (v128.const f32x4 0 0 0 0))) (local.set $t (f32x4.mul (v128.const f32x4 0.5 0.5 0.5 0.5) (f32x4.mul (local.get $t) (local.get $t))))
    (local.set $o (f32x4.lt (local.get $w) (v128.const f32x4 0 0 0 0))) (local.set $t (v128.bitselect (f32x4.sub (v128.const f32x4 1 1 1 1) (local.get $t)) (local.get $t) (local.get $o)))
    (v128.store offset=0x30989c0 (local.get $at) (f32x4.sub (v128.const f32x4 1 1 1 1)
      (f32x4.mul (f32x4.mul (f32x4.mul (f32x4.sub (v128.const f32x4 1 1 1 1) (local.get $t)) (v128.load offset=0x1d400 (local.get $i))) (f32x4.splat (local.get $fy))) (f32x4.splat (local.get $fz)))))
    (local.set $g (v128.load offset=0x1d000 (local.get $i))) (local.set $t (i32x4.splat (local.get $hu)))
    (local.set $w (v128.or (v128.and (f32x4.lt (local.get $w) (v128.const f32x4 2.5 2.5 2.5 2.5)) (v128.const i32x4 1 1 1 1)) (v128.and (v128.or (local.get $g) (local.get $t)) (v128.const i32x4 2 2 2 2))))
    (v128.store32_lane offset=0xab5040 0 (i32.add (local.get $c) (i32.shr_u (local.get $i) (i32.const 2))) (i8x16.shuffle 0 4 8 12 0 4 8 12 0 4 8 12 0 4 8 12 (local.get $w) (local.get $w)))
    ;; the faces
    (if (i32x4.all_true (f32x4.ge (local.get $a) (f32x4.splat (local.get $skin)))) (then (local.set $o (v128.and (local.get $o) (v128.const f32x4 1 1 1 1))) (local.set $u (local.get $o)) (local.set $v (local.get $o)))
      (else
        (local.set $u (call $lay_share (call $lay_gaps (i32.const 0x1e400) (local.get $end) (local.get $x) (local.get $y5) (local.get $z5)))) (local.set $v (call $lay_share (call $lay_gaps (i32.const 0x1e400) (local.get $end) (local.get $m) (local.get $y0) (local.get $z5))))
        (local.set $o (call $lay_share (call $lay_gaps (i32.const 0x1e400) (local.get $end) (local.get $m) (local.get $y5) (local.get $z0))))))
    (v128.store offset=0x2e58600 (local.get $at) (v128.bitselect (v128.const f32x4 1 1 1 1) (local.get $u) (v128.or (v128.load offset=0x1d200 (local.get $i)) (local.get $t))))
    (v128.store offset=0x2f18740 (local.get $at) (v128.bitselect (v128.const f32x4 1 1 1 1) (local.get $v) (v128.or (local.get $g) (i32x4.splat (local.get $hv))))) (v128.store offset=0x2fd8880 (local.get $at) (v128.bitselect (v128.const f32x4 1 1 1 1) (local.get $o) (v128.or (local.get $g) (i32x4.splat (local.get $hw))))))
    (local.set $x (f32x4.add (local.get $x) (v128.const f32x4 4 4 4 4))) (local.set $at (i32.add (local.get $at) (i32.const 16)))
    (br_if $next (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (i32.shl (local.get $nx) (i32.const 2))))))
;; the solid share of each face and middle, and the pull at each face. Called once a world is set. Row by row: the walls, then the
;; still solids that come near enough to the row to change a thing in it
(func (export "w_lay") (local $nx i32) (local $ny i32) (local $nz i32) (local $shut i32) (local $j i32) (local $k i32) (local $c i32) (local $p i32) (local $end i32) (local $ends i32) (local $gy i32) (local $gz i32) (local $hu i32) (local $hv i32) (local $hw i32)
  (local $y f32) (local $z f32) (local $fy f32) (local $fz f32) (local $skin f32) (local $wide f32) (local $v v128)
  (local.set $nx (i32.load (i32.const 0x450))) (local.set $ny (i32.load (i32.const 0x454))) (local.set $nz (i32.load (i32.const 0x458))) (local.set $shut (i32.load (i32.const 0x464)))
  (call $lay_side (i32.const 0x1d000) (local.get $nx) (i32.and (local.get $shut) (i32.const 1)) (i32.and (i32.shr_u (local.get $shut) (i32.const 1)) (i32.const 1)))
  (call $lay_side (i32.const 0x1d600) (local.get $ny) (i32.and (i32.shr_u (local.get $shut) (i32.const 2)) (i32.const 1)) (i32.and (i32.shr_u (local.get $shut) (i32.const 3)) (i32.const 1)))
  (call $lay_side (i32.const 0x1dc00) (local.get $nz) (i32.and (i32.shr_u (local.get $shut) (i32.const 4)) (i32.const 1)) (i32.and (i32.shr_u (local.get $shut) (i32.const 5)) (i32.const 1)))
  ;; from a cell's middle to its face the gap changes by a half at most (a half space whose way out is longer than one: by more), and by
  ;; what the sums round: so far from a skin a face is bare, or covered whole
  (local.set $end (i32.add (i32.const 0x900) (i32.shl (i32.load (i32.const 0x41c)) (i32.const 5)))) (local.set $p (i32.const 0x900)) (local.set $skin (f32.const 1))
  (block $done (loop $part (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (local.set $v (f32x4.abs (v128.load offset=16 (local.get $p)))) (local.set $wide (f32.const 1))
    (if (i32.gt_u (i32.load offset=12 (local.get $p)) (i32.const 1)) (then (local.set $wide (call $mx (call $mx (call $mx (f32x4.extract_lane 0 (local.get $v)) (f32x4.extract_lane 1 (local.get $v))) (f32x4.extract_lane 2 (local.get $v))) (f32.const 1)))))
    (local.set $v (f32x4.add (local.get $v) (f32x4.abs (call $xyz (v128.load (local.get $p))))))
    (local.set $skin (call $mx (local.get $skin) (f32.mul (local.get $wide) (f32.add (f32.const 1.01) (f32.mul (f32.const 4e-6) (f32.add (f32.add (f32.add (f32x4.extract_lane 0 (local.get $v)) (f32x4.extract_lane 1 (local.get $v))) (f32x4.extract_lane 2 (local.get $v))) (f32.add (f32x4.extract_lane 3 (local.get $v)) (f32.const 128))))))))
    (local.set $p (i32.add (local.get $p) (i32.const 32))) (br $part)))
  (loop $layers
    (local.set $z (f32.convert_i32_s (local.get $k))) (local.set $p (i32.add (i32.const 0x1dc00) (i32.shl (local.get $k) (i32.const 2)))) (local.set $gz (i32.load (local.get $p))) (local.set $fz (f32.load offset=0x400 (local.get $p)))
    (local.set $ends (call $lay_near (i32.const 0x900) (local.get $end) (i32.const 0x1e200) (i32.const 2) (local.get $z) (f32.add (local.get $z) (f32.const 0.5)) (f32.const 2.5))) (local.set $j (i32.const 0))
    (loop $rows
      (local.set $y (f32.convert_i32_s (local.get $j))) (local.set $p (i32.add (i32.const 0x1d600) (i32.shl (local.get $j) (i32.const 2)))) (local.set $gy (i32.load (local.get $p))) (local.set $fy (f32.load offset=0x400 (local.get $p)))
      (local.set $hu (i32.or (local.get $gy) (local.get $gz))) (local.set $hv (i32.or (i32.load offset=0x200 (local.get $p)) (local.get $gz))) (local.set $hw (i32.or (local.get $gy) (i32.load offset=0x1de00 (i32.shl (local.get $k) (i32.const 2)))))
      (call $lay_walls (local.get $c) (local.get $nx) (local.get $hu) (local.get $hv) (local.get $hw) (f32.mul (local.get $fy) (local.get $fz)))
      (local.set $p (call $lay_near (i32.const 0x1e200) (local.get $ends) (i32.const 0x1e400) (i32.const 1) (local.get $y) (f32.add (local.get $y) (f32.const 0.5)) (f32.const 2.5)))
      (if (i32.ne (local.get $p) (i32.const 0x1e400)) (then (call $lay_solids (local.get $c) (local.get $nx) (local.get $y) (local.get $z) (local.get $hu) (local.get $hv) (local.get $hw) (local.get $fy) (local.get $fz) (local.get $p) (local.get $skin))))
      (local.set $c (i32.add (local.get $c) (local.get $nx))) (br_if $rows (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $ny))))
    (br_if $layers (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $nz))))
  (call $haul))

;; ---- parcels by the brush
;; how many frozen parcels each cell holds
(func $fill_ice (local $i i32) (local $n i32) (local $b i32) (local $m i32) (local $c i32)
  (call $begin_wipe (i32.const 0x38d9780) (i32.shl (i32.load (i32.const 0x460)) (i32.const 2)) (v128.const i64x2 0 0)) (local.set $n (i32.load (i32.const 0x400)))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (local.set $b (i8x16.bitmask (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2))))
    (if (local.get $b) (then (loop $frozen
      (local.set $m (i32.add (local.get $i) (i32.ctz (local.get $b))))
      (if (i32.lt_u (local.get $m) (local.get $n)) (then (local.set $c (i32.shl (call $cell (v128.load offset=0x214000 (i32.shl (local.get $m) (i32.const 4)))) (i32.const 2))) (i32.store offset=0x38d9780 (local.get $c) (i32.add (i32.load offset=0x38d9780 (local.get $c)) (i32.const 1)))))
      (br_if $frozen (local.tee $b (i32.and (local.get $b) (i32.sub (local.get $b) (i32.const 1))))))))
    (local.set $i (i32.add (local.get $i) (i32.const 16))) (br $next))))
;; the things there are, at 0x1d700, sixteen bytes each: the mover, its place along x, and the square of how far from its middle a cell's
;; middle can be if a place in that cell is to lie within 0.15 of its skin. $half: how far a parcel is thrown from its lattice place. The end of the list
(func $fill_things (param $half f32) (result i32) (local $m i32) (local $to i32) (local $p i32) (local $end i32) (local $far f32) (local $s f32) (local $q v128)
  (local.set $m (call $mover (i32.const 1))) (local.set $to (i32.const 0x1d700))
  (loop $next
    (if (i32.load offset=224 (local.get $m)) (then
      (local.set $p (i32.add (i32.const 0xe000) (i32.mul (i32.load offset=232 (local.get $m)) (i32.const 272)))) (local.set $end (i32.add (local.get $p) (i32.shl (i32.load (local.get $p)) (i32.const 5)))) (local.set $far (f32.const 0))
      (block $done (loop $part (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
        (local.set $far (call $mx (local.get $far) (if (result f32) (i32.gt_u (i32.load offset=28 (local.get $p)) (i32.const 1)) (then (f32.const inf))
          (else (f32.add (f32.add (call $len3 (v128.load offset=16 (local.get $p))) (call $len3 (v128.load offset=32 (local.get $p)))) (f32.abs (f32.load offset=44 (local.get $p))))))))
        (local.set $p (i32.add (local.get $p) (i32.const 32))) (br $part)))
      ;; a turn that is none, or next to no scale: no place is far enough
      (local.set $s (f32.load offset=172 (local.get $m))) (local.set $q (v128.load offset=48 (local.get $m)))
      (local.set $far (f32.add (f32.mul (f32.add (f32.mul (local.get $far) (local.get $s)) (f32.const 0.15)) (f32.const 1.01)) (f32.add (f32.mul (f32.add (f32.const 0.25) (local.get $half)) (f32.const 1.7321)) (f32.const 0.05))))
      (if (i32.eqz (i32.and (f32.gt (local.get $s) (f32.const 1e-6)) (f32.lt (f32.abs (f32.sub (f32.add (call $dot3 (local.get $q) (local.get $q)) (f32.mul (f32x4.extract_lane 3 (local.get $q)) (f32x4.extract_lane 3 (local.get $q)))) (f32.const 1))) (f32.const 2e-3)))) (then (local.set $far (f32.const inf))))
      (i32.store (local.get $to) (local.get $m)) (f32.store offset=4 (local.get $to) (f32.load (local.get $m))) (f32.store offset=8 (local.get $to) (f32.mul (local.get $far) (local.get $far))) (local.set $to (i32.add (local.get $to) (i32.const 16)))))
    (br_if $next (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xa580))))
  (local.get $to))
;; those of them that a row of cells comes near, at 0x1d880, with what is left of the square for the distance along x
(func $fill_near (param $end i32) (param $y f32) (param $z f32) (result i32) (local $p i32) (local $to i32) (local $m i32) (local $a f32) (local $b f32)
  (local.set $p (i32.const 0x1d700)) (local.set $to (i32.const 0x1d880))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (local.set $m (i32.load (local.get $p))) (local.set $a (f32.sub (local.get $y) (f32.load offset=4 (local.get $m)))) (local.set $b (f32.sub (local.get $z) (f32.load offset=8 (local.get $m))))
    (local.set $a (f32.sub (f32.load offset=8 (local.get $p)) (f32.add (f32.mul (local.get $a) (local.get $a)) (f32.mul (local.get $b) (local.get $b)))))
    (if (i32.eqz (f32.lt (local.get $a) (f32.const 0))) (then (i64.store (local.get $to) (i64.load (local.get $p))) (f32.store offset=8 (local.get $to) (local.get $a)) (local.set $to (i32.add (local.get $to) (i32.const 16)))))
    (local.set $p (i32.add (local.get $p) (i32.const 16))) (br $next)))
  (local.get $to))
;; which of the four places at $at are in the way of the still world (within 0.1, the solids at 0x1d500 up to $solids) or of a thing
;; (within 0.15, those at 0x1d880 up to $things), as bits. $mid: the middle of their cell along x
(func $fill_bad (param $at i32) (param $mid f32) (param $solids i32) (param $things i32) (result i32) (local $e i32) (local $m i32) (local $h i32) (local $d f32)
  (local $a v128) (local $b v128) (local $c v128) (local $x v128) (local $y v128) (local $z v128) (local $s v128) (local $bad v128)
  (local.set $a (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (v128.load (local.get $at)) (v128.load offset=16 (local.get $at)))) (local.set $b (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (v128.load offset=32 (local.get $at)) (v128.load offset=48 (local.get $at))))
  (local.set $x (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))) (local.set $y (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b)))
  (local.set $a (i8x16.shuffle 8 9 10 11 24 25 26 27 8 9 10 11 24 25 26 27 (v128.load (local.get $at)) (v128.load offset=16 (local.get $at)))) (local.set $b (i8x16.shuffle 8 9 10 11 24 25 26 27 8 9 10 11 24 25 26 27 (v128.load offset=32 (local.get $at)) (v128.load offset=48 (local.get $at))))
  (local.set $z (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b)))
  (local.set $bad (f32x4.lt (call $lay_gaps (i32.const 0x1d500) (local.get $solids) (local.get $x) (local.get $y) (local.get $z)) (v128.const f32x4 0.1 0.1 0.1 0.1))) (local.set $e (i32.const 0x1d880))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $e) (local.get $things)))
    (local.set $d (f32.sub (local.get $mid) (f32.load offset=4 (local.get $e))))
    (if (i32.eqz (f32.gt (f32.mul (local.get $d) (local.get $d)) (f32.load offset=8 (local.get $e)))) (then
      ;; the four places in the thing's own axes and scale
      (local.set $m (i32.load (local.get $e))) (local.set $s (v128.load32_splat offset=188 (local.get $m))) (local.set $h (i32.add (i32.const 0xe010) (i32.mul (i32.load offset=232 (local.get $m)) (i32.const 272))))
      (local.set $a (f32x4.sub (local.get $x) (v128.load32_splat (local.get $m)))) (local.set $b (f32x4.sub (local.get $y) (v128.load32_splat offset=4 (local.get $m)))) (local.set $c (f32x4.sub (local.get $z) (v128.load32_splat offset=8 (local.get $m))))
      (local.set $bad (v128.or (local.get $bad) (f32x4.lt (f32x4.mul (call $lay_gaps (local.get $h) (i32.add (local.get $h) (i32.shl (i32.load (i32.sub (local.get $h) (i32.const 16))) (i32.const 5)))
        (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (v128.load32_splat offset=64 (local.get $m)) (local.get $a)) (f32x4.mul (v128.load32_splat offset=80 (local.get $m)) (local.get $b))) (f32x4.mul (v128.load32_splat offset=96 (local.get $m)) (local.get $c))) (local.get $s))
        (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (v128.load32_splat offset=68 (local.get $m)) (local.get $a)) (f32x4.mul (v128.load32_splat offset=84 (local.get $m)) (local.get $b))) (f32x4.mul (v128.load32_splat offset=100 (local.get $m)) (local.get $c))) (local.get $s))
        (f32x4.mul (f32x4.add (f32x4.add (f32x4.mul (v128.load32_splat offset=72 (local.get $m)) (local.get $a)) (f32x4.mul (v128.load32_splat offset=88 (local.get $m)) (local.get $b))) (f32x4.mul (v128.load32_splat offset=104 (local.get $m)) (local.get $c))) (local.get $s)))
        (v128.load32_splat offset=172 (local.get $m))) (v128.const f32x4 0.15 0.15 0.15 0.15))))))
    (local.set $e (i32.add (local.get $e) (i32.const 16))) (br $next)))
  (i32x4.bitmask (local.get $bad)))
;; the cells 2 to nx - 3 of row $j, $k. The brush's parts are at 0x1d200 up to $brush
(func $fill_row (param $j i32) (param $k i32) (param $brush i32) (param $solids i32) (param $things i32) (param $kind i32) (param $label i32) (param $h i32) (param $t f32) (param $jit f32)
  (local $c i32) (local $end i32) (local $n i32) (local $die i32) (local $eight i32) (local $lattice i32) (local $near i32) (local $in i32) (local $left i32) (local $m i32) (local $a i32) (local $b i32) (local $mid f32)
  (local $place v128) (local $x v128) (local $y v128) (local $z v128) (local $z2 v128) (local $q v128)
  (local.set $n (i32.load (i32.const 0x400))) (local.set $die (i32.load (i32.const 0x44c))) (local.set $eight (i32.eq (i32.load (i32.const 0x468)) (i32.const 8)))
  (local.set $lattice (select (i32.const 0x780) (i32.const 0x800) (local.get $eight))) (local.set $near (i32.or (i32.ne (local.get $solids) (i32.const 0x1d500)) (i32.ne (local.get $things) (i32.const 0x1d880))))
  (local.set $place (f32x4.convert_i32x4_s (i32x4.replace_lane 2 (i32x4.replace_lane 1 (v128.const i32x4 2 0 0 0) (local.get $j)) (local.get $k)))) (local.set $mid (f32.const 2.5))
  (local.set $y (f32x4.splat (f32.convert_i32_s (local.get $j)))) (local.set $z (f32x4.splat (f32.convert_i32_s (local.get $k))))
  (if (local.get $eight)
    (then (local.set $x (v128.const f32x4 2.25 2.75 2.25 2.75)) (local.set $y (f32x4.add (local.get $y) (v128.const f32x4 0.25 0.25 0.75 0.75))) (local.set $z2 (f32x4.add (local.get $z) (v128.const f32x4 0.75 0.75 0.75 0.75))) (local.set $z (f32x4.add (local.get $z) (v128.const f32x4 0.25 0.25 0.25 0.25))))
    (else (local.set $x (v128.const f32x4 2.25 2.75 2.75 2.25)) (local.set $y (f32x4.add (local.get $y) (v128.const f32x4 0.25 0.75 0.25 0.75))) (local.set $z (f32x4.add (local.get $z) (v128.const f32x4 0.25 0.25 0.75 0.75)))))
  (local.set $c (i32.add (i32.const 2) (i32.add (i32.mul (local.get $j) (i32.load (i32.const 0x450))) (i32.mul (local.get $k) (i32.load (i32.const 0x45c)))))) (local.set $end (i32.add (local.get $c) (i32.sub (i32.load (i32.const 0x450)) (i32.const 4))))
  (loop $cells
    (local.set $in (i32x4.bitmask (f32x4.le (call $lay_gaps (i32.const 0x1d200) (local.get $brush) (local.get $x) (local.get $y) (local.get $z)) (v128.const f32x4 0 0 0 0))))
    (if (local.get $eight) (then (local.set $in (i32.or (local.get $in) (i32.shl (i32x4.bitmask (f32x4.le (call $lay_gaps (i32.const 0x1d200) (local.get $brush) (local.get $x) (local.get $y) (local.get $z2)) (v128.const f32x4 0 0 0 0))) (i32.const 4))))))
    (if (local.get $in) (then
      ;; every place inside the brush is thrown a little, whether a parcel comes there or not
      (local.set $left (local.get $in))
      (loop $places
        (local.set $m (i32.shl (i32.ctz (local.get $left)) (i32.const 4))) (local.set $q (f32x4.add (local.get $place) (v128.load (i32.add (local.get $lattice) (local.get $m)))))
        (if (f32.gt (local.get $jit) (f32.const 0)) (then
          (local.set $die (i32.xor (local.get $die) (i32.shl (local.get $die) (i32.const 13)))) (local.set $die (i32.xor (local.get $die) (i32.shr_u (local.get $die) (i32.const 17)))) (local.set $die (i32.xor (local.get $die) (i32.shl (local.get $die) (i32.const 5)))) (local.set $a (local.get $die))
          (local.set $die (i32.xor (local.get $die) (i32.shl (local.get $die) (i32.const 13)))) (local.set $die (i32.xor (local.get $die) (i32.shr_u (local.get $die) (i32.const 17)))) (local.set $die (i32.xor (local.get $die) (i32.shl (local.get $die) (i32.const 5)))) (local.set $b (local.get $die))
          (local.set $die (i32.xor (local.get $die) (i32.shl (local.get $die) (i32.const 13)))) (local.set $die (i32.xor (local.get $die) (i32.shr_u (local.get $die) (i32.const 17)))) (local.set $die (i32.xor (local.get $die) (i32.shl (local.get $die) (i32.const 5))))
          (local.set $q (f32x4.add (local.get $q) (f32x4.mul (f32x4.sub (f32x4.mul (f32x4.convert_i32x4_s (i32x4.shr_u (i32x4.replace_lane 2 (i32x4.replace_lane 1 (i32x4.replace_lane 0 (v128.const i32x4 0 0 0 0) (local.get $a)) (local.get $b)) (local.get $die)) (i32.const 8)))
            (v128.const f32x4 0x1p-24 0x1p-24 0x1p-24 0x1p-24)) (v128.const f32x4 0.5 0.5 0.5 0)) (f32x4.splat (local.get $jit)))))))
        (v128.store offset=0x1d000 (local.get $m) (local.get $q))
        (br_if $places (local.tee $left (i32.and (local.get $left) (i32.sub (local.get $left) (i32.const 1))))))
      ;; water and steam come only where no ice is, and nothing into a solid or a thing
      (if (i32.and (i32.ne (i32.and (local.get $kind) (i32.const 3)) (i32.const 2)) (i32.ne (i32.load offset=0x38d9780 (i32.shl (local.get $c) (i32.const 2))) (i32.const 0))) (then (local.set $in (i32.const 0))))
      (if (i32.and (local.get $near) (i32.ne (local.get $in) (i32.const 0))) (then
        (local.set $left (call $fill_bad (i32.const 0x1d000) (local.get $mid) (local.get $solids) (local.get $things)))
        (if (local.get $eight) (then (local.set $left (i32.or (local.get $left) (i32.shl (call $fill_bad (i32.const 0x1d040) (local.get $mid) (local.get $solids) (local.get $things)) (i32.const 4))))))
        (local.set $in (i32.and (local.get $in) (i32.xor (local.get $left) (i32.const -1))))))
      (if (local.get $in) (then (loop $comes
        (local.set $q (v128.load offset=0x1d000 (i32.shl (i32.ctz (local.get $in)) (i32.const 4))))
        (if (i32.and (i32.lt_s (local.get $n) (i32.const 98304)) (call $put_in (local.get $q))) (then
          (call $put_at (local.get $n) (local.get $q) (v128.const f32x4 0 0 0 1) (local.get $h) (local.get $t) (local.get $kind) (local.get $label)) (local.set $n (i32.add (local.get $n) (i32.const 1)))))
        (br_if $comes (local.tee $in (i32.and (local.get $in) (i32.sub (local.get $in) (i32.const 1))))))))))
    (local.set $place (f32x4.add (local.get $place) (v128.const f32x4 1 0 0 0))) (local.set $x (f32x4.add (local.get $x) (v128.const f32x4 1 1 1 1))) (local.set $mid (f32.add (local.get $mid) (f32.const 1)))
    (br_if $cells (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $end))))
  (i32.store (i32.const 0x400) (local.get $n)) (i32.store (i32.const 0x44c) (local.get $die)))
;; Parcels on an even lattice wherever the brush reaches (the last shape, its parts laid out in the world), each thrown by up to half of
;; $jit: clear of the still world and of things, water and steam only where no ice is. How many
(func (export "w_fill") (param $kind i32) (param $label i32) (param $t f32) (param $jit f32) (result i32)
  (local $h i32) (local $n i32) (local $j i32) (local $k i32) (local $all i32) (local $brush i32) (local $solids i32) (local $end i32) (local $row i32) (local $near i32) (local $half f32) (local $warm f32) (local $y f32) (local $z f32)
  ;; before the first world there are no cells to fill
  (call $known (local.get $kind) (local.get $label)) (if (i32.eqz (i32.load (i32.const 0x450))) (then (return (i32.const 0)))) (call $fill_ice)
  (local.set $h (call $enth (local.get $t) (i32.shr_u (local.get $kind) (i32.const 2)))) (local.set $warm (call $temp (local.get $h) (i32.shr_u (local.get $kind) (i32.const 2)))) (local.set $n (i32.load (i32.const 0x400)))
  (local.set $half (if (result f32) (f32.gt (local.get $jit) (f32.const 0)) (then (f32.mul (local.get $jit) (f32.const 0.5))) (else (f32.const 0)))) (local.set $all (call $fill_things (local.get $half)))
  (local.set $k (i32.const 2))
  (loop $layers
    (local.set $z (f32.convert_i32_s (local.get $k)))
    (local.set $brush (call $lay_near (i32.const 0xf000) (i32.add (i32.const 0xf000) (i32.shl (i32.load (i32.const 0xeff0)) (i32.const 5))) (i32.const 0x1d100) (i32.const 2) (f32.add (local.get $z) (f32.const 0.25)) (f32.add (local.get $z) (f32.const 0.75)) (f32.const 0)))
    (if (i32.ne (local.get $brush) (i32.const 0x1d100)) (then
      (local.set $solids (call $lay_near (i32.const 0x900) (i32.add (i32.const 0x900) (i32.shl (i32.load (i32.const 0x41c)) (i32.const 5))) (i32.const 0x1d300) (i32.const 2)
        (f32.sub (f32.add (local.get $z) (f32.const 0.25)) (local.get $half)) (f32.add (f32.add (local.get $z) (f32.const 0.75)) (local.get $half)) (f32.const 0.1))) (local.set $j (i32.const 2))
      (loop $rows
        (local.set $y (f32.convert_i32_s (local.get $j)))
        (local.set $end (call $lay_near (i32.const 0x1d100) (local.get $brush) (i32.const 0x1d200) (i32.const 1) (f32.add (local.get $y) (f32.const 0.25)) (f32.add (local.get $y) (f32.const 0.75)) (f32.const 0)))
        (if (i32.ne (local.get $end) (i32.const 0x1d200)) (then
          (local.set $row (call $lay_near (i32.const 0x1d300) (local.get $solids) (i32.const 0x1d500) (i32.const 1) (f32.sub (f32.add (local.get $y) (f32.const 0.25)) (local.get $half)) (f32.add (f32.add (local.get $y) (f32.const 0.75)) (local.get $half)) (f32.const 0.1)))
          (local.set $near (call $fill_near (local.get $all) (f32.add (local.get $y) (f32.const 0.5)) (f32.add (local.get $z) (f32.const 0.5))))
          (call $fill_row (local.get $j) (local.get $k) (local.get $end) (local.get $row) (local.get $near) (local.get $kind) (local.get $label) (local.get $h) (local.get $warm) (local.get $jit))))
        (br_if $rows (i32.lt_s (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.sub (i32.load (i32.const 0x454)) (i32.const 2)))))))
    (br_if $layers (i32.lt_s (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.sub (i32.load (i32.const 0x458)) (i32.const 2)))))
  (local.set $n (i32.sub (i32.load (i32.const 0x400)) (local.get $n))) (if (local.get $n) (then (call $put_books (local.get $n) (local.get $h) (local.get $label) (i32.shr_u (local.get $kind) (i32.const 2))))) (local.get $n))
;; one parcel, from the host
(func (export "w_put") (param $kind i32) (param $label i32) (param $x f32) (param $y f32) (param $z f32) (param $u f32) (param $v f32) (param $w f32) (param $t f32) (result i32)
  (call $put (local.get $kind) (local.get $label) (call $drive_arrow (local.get $x) (local.get $y) (local.get $z)) (call $drive_arrow (local.get $u) (local.get $v) (local.get $w)) (local.get $t)))
;; Water poured in: $count parcels thrown round a spout of radius $r, those of them that fall in the ball. How many there was room for
(func (export "w_pour") (param $count i32) (param $x f32) (param $y f32) (param $z f32) (param $r f32) (param $u f32) (param $v f32) (param $w f32) (param $t f32) (result i32) (local $k i32) (local $h i32) (local $n i32) (local $at v128) (local $speed v128) (local $j v128) (local $warm f32)
  (local.set $at (call $drive_arrow (local.get $x) (local.get $y) (local.get $z))) (local.set $speed (f32x4.replace_lane 3 (call $drive_arrow (local.get $u) (local.get $v) (local.get $w)) (f32.const 1)))
  (local.set $h (call $enth (local.get $t) (i32.const 0))) (local.set $warm (call $temp (local.get $h) (i32.const 0))) (local.set $n (i32.load (i32.const 0x400)))
  (block $done (loop $next (br_if $done (i32.le_s (local.get $count) (i32.const 0))) (local.set $count (i32.sub (local.get $count) (i32.const 1)))
    ;; twice what is less a half: the referee's twice, less one
    (local.set $j (call $rnd3)) (local.set $j (f32x4.add (local.get $j) (local.get $j))) (br_if $next (f32.gt (call $dot3 (local.get $j) (local.get $j)) (f32.const 1)))
    (local.set $j (f32x4.add (local.get $at) (f32x4.mul (local.get $j) (f32x4.splat (local.get $r))))) (br_if $next (f32.lt (call $world_gap (local.get $j)) (f32.const 0.1)))
    (br_if $next (i32.or (i32.ge_s (local.get $n) (i32.const 98304)) (i32.eqz (call $put_in (local.get $j)))))
    (call $put_at (local.get $n) (local.get $j) (local.get $speed) (local.get $h) (local.get $warm) (i32.const 1) (i32.const 0)) (local.set $n (i32.add (local.get $n) (i32.const 1))) (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $next)))
  (i32.store (i32.const 0x400) (local.get $n)) (call $put_books (local.get $k) (local.get $h) (i32.const 0) (i32.const 0)) (local.get $k))
;; Water let out: up to $count parcels within $r of a drain. Four are looked at together, and the first of them that goes, goes
(func (export "w_drain") (param $count i32) (param $x f32) (param $y f32) (param $z f32) (param $r f32) (result i32) (local $i i32) (local $k i32) (local $n i32) (local $q i32) (local $b i32) (local $at v128) (local $r2 v128) (local $c v128) (local $d v128) (local $e v128) (local $f v128) (local $u v128) (local $v v128)
  (local.set $at (call $drive_arrow (local.get $x) (local.get $y) (local.get $z))) (local.set $r2 (f32x4.splat (f32.mul (local.get $r) (local.get $r)))) (local.set $n (i32.load (i32.const 0x400)))
  (block $done (loop $next (br_if $done (i32.or (i32.ge_u (local.get $i) (local.get $n)) (i32.ge_s (local.get $k) (local.get $count))))
    (local.set $q (i32.shl (local.get $i) (i32.const 4)))
    (local.set $c (f32x4.sub (v128.load offset=0x214000 (local.get $q)) (local.get $at))) (local.set $d (f32x4.sub (v128.load offset=0x214010 (local.get $q)) (local.get $at))) (local.set $e (f32x4.sub (v128.load offset=0x214020 (local.get $q)) (local.get $at))) (local.set $f (f32x4.sub (v128.load offset=0x214030 (local.get $q)) (local.get $at)))
    (local.set $c (f32x4.mul (local.get $c) (local.get $c))) (local.set $d (f32x4.mul (local.get $d) (local.get $d))) (local.set $e (f32x4.mul (local.get $e) (local.get $e))) (local.set $f (f32x4.mul (local.get $f) (local.get $f)))
    (local.set $u (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $c) (local.get $d))) (local.set $v (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $e) (local.get $f)))
    (local.set $c (i8x16.shuffle 8 9 10 11 24 25 26 27 8 9 10 11 24 25 26 27 (local.get $c) (local.get $d))) (local.set $e (i8x16.shuffle 8 9 10 11 24 25 26 27 8 9 10 11 24 25 26 27 (local.get $e) (local.get $f)))
    (local.set $b (i32.and (i32x4.bitmask (f32x4.lt (f32x4.add (f32x4.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $u) (local.get $v)) (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $u) (local.get $v))) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $c) (local.get $e))) (local.get $r2)))
      (i8x16.bitmask (i8x16.eq (v128.and (v128.load32_zero offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 0 0 0 0 0 0 0 0 0 0 0 0)) (v128.const i8x16 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1)))))
    (if (i32.eqz (local.get $b)) (then (local.set $i (i32.add (local.get $i) (i32.const 4))) (br $next)))
    (local.set $i (i32.add (local.get $i) (i32.ctz (local.get $b)))) (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (call $take (local.get $i)) (local.set $n (i32.sub (local.get $n) (i32.const 1))) (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $next)))
  (i64.store (i32.const 0x5c0) (i64.add (i64.load (i32.const 0x5c0)) (i64.extend_i32_u (local.get $k)))) (local.get $k))

;; ---- things
;; the address of mover $b, of which there are 64
(func $thing_at (param $b i32) (result i32) (if (i32.ge_u (local.get $b) (i32.const 64)) (then (unreachable))) (call $mover (local.get $b)))
;; the address of thing $b, 1 to 24, or 0 where there is none: the world is number 0 and ice 25 and up, and they do not do what a thing does
(func $thing_there (param $b i32) (result i32) (local $m i32)
  (local.set $m (call $thing_at (local.get $b)))
  (select (local.get $m) (i32.const 0) (i32.and (i32.lt_u (i32.sub (local.get $b) (i32.const 1)) (i32.const 24)) (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0)))))
;; a thing: its shape and scale, the radius that holds the shape, its mass and inertia, the parcels that would cover its skin, its bounce
;; and friction, its place and speed. Its number. -1: there is no room
(func (export "w_thing") (param $shape i32) (param $scale f32) (param $hold f32) (param $mass f32) (param $i1 f32) (param $i2 f32) (param $i3 f32) (param $skin f32) (param $e f32) (param $mu f32) (param $x f32) (param $y f32) (param $z f32) (param $u f32) (param $v f32) (param $w f32) (result i32)
  (local $b i32) (local $m i32) (local $h i32) (local $k i32) (local $s f32) (local $q f32)
  (local.set $b (i32.const 1))
  (block $found (loop $next (br_if $found (i32.eqz (i32.load offset=224 (local.tee $m (call $mover (local.get $b)))))) (br_if $next (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 25)))) (return (i32.const -1)))
  (if (i32.ge_u (local.get $shape) (i32.const 16)) (then (unreachable))) (local.set $h (i32.add (i32.const 0xe000) (i32.mul (local.get $shape) (i32.const 272)))) (call $begin_empty (local.get $m))
  (i32.store offset=224 (local.get $m) (i32.const 1)) (i32.store offset=232 (local.get $m) (local.get $shape)) (i32.store offset=236 (local.get $m) (local.get $b))
  (v128.store (local.get $m) (f32x4.replace_lane 3 (call $drive_arrow (local.get $x) (local.get $y) (local.get $z)) (f32.mul (local.get $hold) (local.get $scale)))) (v128.store offset=16 (local.get $m) (call $drive_arrow (local.get $u) (local.get $v) (local.get $w)))
  (f32.store offset=44 (local.get $m) (local.get $mass)) (v128.store offset=160 (local.get $m) (f32x4.replace_lane 3 (call $drive_arrow (local.get $i1) (local.get $i2) (local.get $i3)) (local.get $scale)))
  (f32.store offset=176 (local.get $m) (local.get $skin)) (f32.store offset=188 (local.get $m) (f32.div (f32.const 1) (local.get $scale))) (f32.store offset=192 (local.get $m) (local.get $e)) (f32.store offset=196 (local.get $m) (local.get $mu))
  ;; a ball's soft skin holds the ball's own volume: q^3 + q/4 = s^3, four times nearer by its slope
  (if (i32.and (i32.eq (i32.load (local.get $h)) (i32.const 1)) (i32.eqz (i32.load offset=28 (local.get $h)))) (then
    (local.set $s (f32.mul (local.get $scale) (f32.load offset=44 (local.get $h)))) (local.set $q (local.get $s))
    (loop $nearer
      (local.set $q (f32.sub (local.get $q) (f32.div (f32.sub (f32.add (f32.mul (f32.mul (local.get $q) (local.get $q)) (local.get $q)) (f32.mul (f32.const 0.25) (local.get $q))) (f32.mul (f32.mul (local.get $s) (local.get $s)) (local.get $s)))
        (f32.add (f32.mul (f32.mul (f32.const 3) (local.get $q)) (local.get $q)) (f32.const 0.25)))))
      (br_if $nearer (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4))))
    (f32.store offset=184 (local.get $m) (f32.sub (local.get $q) (local.get $s)))))
  (call $turn (local.get $m)) (local.get $b))
;; a piece of ice stands fast on the floor, or is let go
(func (export "w_anchor") (param $b i32) (param $on i32) (local $m i32)
  (local.set $m (call $thing_at (local.get $b)))
  (if (i32.and (i32.ge_u (local.get $b) (i32.const 25)) (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0))) (then (i32.store offset=244 (local.get $m) (local.get $on)) (i32.store offset=228 (local.get $m) (local.get $on)))))
;; a thing's heat: heat for a kelvin, its temperature, and what still air takes for a kelvin and second
(func (export "w_heat") (param $b i32) (param $cap f32) (param $t f32) (param $air f32) (local $m i32) (local $h i64)
  (if (i32.eqz (local.tee $m (call $thing_there (local.get $b)))) (then (return))) (local.set $h (i64.trunc_sat_f64_s (f64.mul (f64.promote_f32 (local.get $cap)) (f64.promote_f32 (local.get $t)))))
  (i64.store (i32.const 0x5a0) (i64.add (i64.sub (i64.load (i32.const 0x5a0)) (i64.add (i64.load offset=208 (local.get $m)) (i64.load offset=216 (local.get $m)))) (local.get $h)))
  (f32.store offset=200 (local.get $m) (local.get $cap)) (f32.store offset=204 (local.get $m) (local.get $air)) (i64.store offset=208 (local.get $m) (local.get $h)) (i64.store offset=216 (local.get $m) (i64.const 0)))
;; a thing is turned: four numbers of length one
(func (export "w_turn") (param $b i32) (param $q0 f32) (param $q1 f32) (param $q2 f32) (param $q3 f32) (local $m i32)
  (if (i32.eqz (local.tee $m (call $thing_there (local.get $b)))) (then (return))) (v128.store offset=48 (local.get $m) (f32x4.replace_lane 3 (call $drive_arrow (local.get $q0) (local.get $q1) (local.get $q2)) (local.get $q3))) (call $turn (local.get $m)))
;; the arrow x, y, z, 0
(func $drive_arrow (param $x f32) (param $y f32) (param $z f32) (result v128) (f32x4.replace_lane 2 (f32x4.replace_lane 1 (f32x4.replace_lane 0 (v128.const f32x4 0 0 0 0) (local.get $x)) (local.get $y)) (local.get $z)))
;; a thing is held (it moves as it is told, whatever pushes it) or let go, with a speed and a spin
(func (export "w_drive") (param $b i32) (param $held i32) (param $u f32) (param $v f32) (param $w f32) (param $x f32) (param $y f32) (param $z f32) (local $m i32)
  (if (i32.eqz (local.tee $m (call $thing_there (local.get $b)))) (then (return)))
  (i32.store offset=228 (local.get $m) (local.get $held)) (i32.store offset=236 (local.get $m) (local.get $b))
  (f32.store offset=16 (local.get $m) (local.get $u)) (f32.store offset=20 (local.get $m) (local.get $v)) (f32.store offset=24 (local.get $m) (local.get $w)) (f32.store offset=32 (local.get $m) (local.get $x)) (f32.store offset=36 (local.get $m) (local.get $y)) (f32.store offset=40 (local.get $m) (local.get $z))
  (call $turn (local.get $m)))
;; a thing goes, and its heat with it; or a piece of ice loses its place, till its parcels are named again
(func (export "w_lose") (param $b i32) (local $m i32)
  (local.set $m (call $thing_at (local.get $b))) (if (i32.or (i32.eqz (local.get $b)) (i32.eqz (i32.load offset=224 (local.get $m)))) (then (return)))
  (i64.store (i32.const 0x5a0) (i64.sub (i64.load (i32.const 0x5a0)) (i64.add (i64.load offset=208 (local.get $m)) (i64.load offset=216 (local.get $m))))) (call $begin_empty (local.get $m)))
;; $dv and the spin $dw about a middle at the arm $r, added to a speed; its last lane stays
(func $shove_add (param $v v128) (param $dv v128) (param $dw v128) (param $r v128) (result v128)
  (v128.bitselect (f32x4.add (local.get $v) (f32x4.add (local.get $dv) (call $cross3 (local.get $dw) (local.get $r)))) (local.get $v) (v128.const i32x4 -1 -1 -1 0)))
;; A push (mass times speed) at the spot $x, $y, $z of a thing or a piece of ice. A thing in ice passes it to its piece, and a piece to its
;; parcels and to all that is frozen into it. What is held or stands fast takes none
(func (export "w_shove") (param $b i32) (param $x f32) (param $y f32) (param $z f32) (param $jx f32) (param $jy f32) (param $jz f32) (local $m i32) (local $l i32) (local $i i32) (local $n i32) (local $k i32) (local $q i32) (local $j v128) (local $o v128) (local $dv v128) (local $dw v128) (local $w v128) (local $own v128)
  (if (i32.eqz (local.get $b)) (then (return))) (local.set $m (call $thing_at (local.get $b))) (if (i32.or (i32.eqz (i32.load offset=224 (local.get $m))) (i32.load offset=228 (local.get $m))) (then (return)))
  (local.set $l (i32.load offset=236 (local.get $m))) (local.set $m (call $thing_at (local.get $l))) (if (i32.load offset=228 (local.get $m)) (then (return)))
  (local.set $j (call $drive_arrow (local.get $jx) (local.get $jy) (local.get $jz))) (local.set $o (call $xyz (v128.load (local.get $m)))) (local.set $dv (call $scale3 (local.get $j) (f32.load offset=28 (local.get $m))))
  (local.set $dw (call $tab (i32.add (local.get $m) (i32.const 112)) (call $cross3 (f32x4.sub (call $drive_arrow (local.get $x) (local.get $y) (local.get $z)) (local.get $o)) (local.get $j))))
  (local.set $m (call $mover (i32.const 1)))
  (loop $movers
    (if (i32.and (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0)) (i32.eq (i32.load offset=236 (local.get $m)) (local.get $l))) (then
      (v128.store offset=16 (local.get $m) (call $shove_add (v128.load offset=16 (local.get $m)) (local.get $dv) (local.get $dw) (f32x4.sub (v128.load (local.get $m)) (local.get $o))))
      (local.set $w (v128.load offset=32 (local.get $m))) (v128.store offset=32 (local.get $m) (v128.bitselect (f32x4.add (local.get $w) (local.get $dw)) (local.get $w) (v128.const i32x4 -1 -1 -1 0)))))
    (br_if $movers (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xe000))))
  (if (i32.lt_u (local.get $l) (i32.const 25)) (then (return)))
  ;; the piece's own parcels, sixteen looked at together
  (local.set $n (i32.load (i32.const 0x400))) (local.set $own (i8x16.splat (local.get $l)))
  (block $done (loop $next (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
    (local.set $k (i8x16.bitmask (v128.and (i8x16.eq (v128.load offset=0x5ec640 (local.get $i)) (local.get $own)) (i8x16.eq (v128.and (v128.load offset=0x5d4500 (local.get $i)) (v128.const i8x16 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3)) (v128.const i8x16 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2)))))
    (if (i32.gt_u (i32.add (local.get $i) (i32.const 16)) (local.get $n)) (then (local.set $k (i32.and (local.get $k) (i32.sub (i32.shl (i32.const 1) (i32.sub (local.get $n) (local.get $i))) (i32.const 1))))))
    (if (local.get $k) (then (loop $mine
      (local.set $q (i32.shl (i32.add (local.get $i) (i32.ctz (local.get $k))) (i32.const 4)))
      (v128.store offset=0x394140 (local.get $q) (call $shove_add (v128.load offset=0x394140 (local.get $q)) (local.get $dv) (local.get $dw) (f32x4.sub (v128.load offset=0x214000 (local.get $q)) (local.get $o))))
      (br_if $mine (local.tee $k (i32.and (local.get $k) (i32.sub (local.get $k) (i32.const 1))))))))
    (local.set $i (i32.add (local.get $i) (i32.const 16))) (br $next))))
;; what is held at a spot: it gives $q to the parcels inside $r, down to $lo or up to $hi kelvin. Ice that grows there has the name $label
(func (export "w_tool") (param $k i32) (param $x f32) (param $y f32) (param $z f32) (param $r f32) (param $q f32) (param $lo f32) (param $hi f32) (param $label i32) (local $s i32)
  (if (i32.ge_u (local.get $k) (i32.const 4)) (then (unreachable))) (call $known (i32.const 2) (local.get $label)) (local.set $k (i32.shl (local.get $k) (i32.const 5)))
  (v128.store offset=0x600 (local.get $k) (f32x4.replace_lane 3 (call $drive_arrow (local.get $x) (local.get $y) (local.get $z)) (local.get $r))) (f32.store offset=0x610 (local.get $k) (call $clamp (local.get $q) (f32.const -4e7) (f32.const 4e7)))
  ;; its two heats by stuff, eight bytes each, 128 a tool from 0x1c00 on; water's stand in its record too
  (loop $stuffs (i32.store offset=0x1c00 (i32.add (i32.shl (local.get $k) (i32.const 2)) (i32.shl (local.get $s) (i32.const 3))) (call $enth (local.get $lo) (local.get $s))) (i32.store offset=0x1c04 (i32.add (i32.shl (local.get $k) (i32.const 2)) (i32.shl (local.get $s) (i32.const 3))) (call $enth (local.get $hi) (local.get $s)))
    (br_if $stuffs (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 16))))
  (i32.store offset=0x614 (local.get $k) (i32.load offset=0x1c00 (i32.shl (local.get $k) (i32.const 2)))) (i32.store offset=0x618 (local.get $k) (i32.load offset=0x1c04 (i32.shl (local.get $k) (i32.const 2)))) (i32.store offset=0x61c (local.get $k) (local.get $label)))
