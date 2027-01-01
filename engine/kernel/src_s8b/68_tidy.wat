;; =====================================================================================================
;; 68_tidy.wat -- tier S8a, call 17, the clock, and the parcels put in order.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   A step is over: the clock goes on, and so does the count of steps. On every 32nd step the parcels are put in the
;;   order of their cells, so that the parcels of one cell stand together in the memory. They are counted, laid out in
;;   the room of their copies and brought back. Nothing of a parcel changes but its number.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): calls 14, 15 and 16 go by the count of steps. The order of the parcels
;;   is the order of every sum over them, so when they are sorted, and how, belongs to the bits. The gate P3 holds its
;;   bits and P4 what it changed.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. ScenePopulation.lean, `pop_comp`: whole numbers handed from one holder to another compose exactly. $c_tidy
;;   counts the parcels of each cell in whole numbers, and each cell's place is the count of all before it.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 17.
;; REFEREE. holon-splash-ref/src/ice.rs, `Splash::tidy`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: t (0x440) and frame (0x448) on every step. On every 32nd un, which holds how many parcels a cell has,
;;   then where they begin, and last the place after its last one; the copies px2, pv2, ph2, pt2, pk2 and pl2, laid
;;   out in the new order; and px, pv, ph, pt, pk and pl, brought back from them.
;;   Reads: n, nc, nx, sz.
;;   Working room, 0x1d000 to 0x1d010: 1, nx, sz and 0 as f32, how far apart two cells are along x, y and z.
;;
;; CALLS.     none.
;; CALLED BY. 99_calls.wat: $c_tidy.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (no_parcel_to_sort, tidy_quarter).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The count of steps goes on first and is asked then, so the parcels are sorted when 32 steps are done. The step is
;;   made an f64 before it is added to the clock.
;;   Parcels of one cell keep their order among themselves.
;;   un is left as the laying leaves it, and the gate holds it. Where there is no parcel un is 0 and nothing else is
;;   done.
;;   The copies go back by 32 bytes and write up to 31 bytes past the last parcel. There is room for that, and nobody
;;   takes what lies there for a parcel.
;;
;; CONSTANTS. 31: the bits of the count that are 0 on every 32nd step. 2^23: a whole number under it, added to it,
;;   stands in the last bits of an f32, and 0x4b000000, the bits of 2^23, is taken off again.
;; =====================================================================================================

;; $n bytes from $a to $b, by 32: both have room for the last ones
(func $tidy_back (param $a i32) (param $b i32) (param $n i32) (local $i i32)
  (loop $on
    (v128.store (i32.add (local.get $b) (local.get $i)) (v128.load (i32.add (local.get $a) (local.get $i)))) (v128.store offset=16 (i32.add (local.get $b) (local.get $i)) (v128.load offset=16 (i32.add (local.get $a) (local.get $i))))
    (br_if $on (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 32))) (local.get $n)))))
;; call 17, for a step of $dt seconds: the clock and the count of steps go on. On every 32nd step the parcels are
;; sorted by their cells, and those of one cell keep their order
(func $c_tidy (param $dt f32) (local $i i32) (local $n i32) (local $c i32) (local $k i32) (local $a i32) (local $end i32) (local $x v128) (local $sum v128)
  (f64.store (i32.const 0x440) (f64.add (f64.load (i32.const 0x440)) (f64.promote_f32 (local.get $dt)))) (i32.store (i32.const 0x448) (local.tee $i (i32.add (i32.load (i32.const 0x448)) (i32.const 1))))
  (if (i32.and (local.get $i) (i32.const 31)) (then (return)))
  (local.set $end (i32.shl (i32.load (i32.const 0x460)) (i32.const 2)))
  (loop $clean (v128.store offset=0x38d9780 (local.get $c) (v128.const i64x2 0 0)) (br_if $clean (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 16))) (local.get $end))))
  (local.set $n (i32.load (i32.const 0x400))) (if (i32.eqz (local.get $n)) (then (return)))
  ;; how many parcels each cell has. Whole numbers under 2^23 are exact in f32, and 2^23 more puts them in the last bits
  (v128.store (i32.const 0x1d000) (f32x4.replace_lane 2 (f32x4.replace_lane 1 (v128.const f32x4 1 0 0 0) (f32.convert_i32_s (i32.load (i32.const 0x450)))) (f32.convert_i32_s (i32.load (i32.const 0x45c))))) (local.set $i (i32.const 0))
  (loop $count
    (local.set $x (f32x4.mul (f32x4.floor (v128.load offset=0x214000 (i32.shl (local.get $i) (i32.const 4)))) (v128.load (i32.const 0x1d000))))
    (local.set $c (i32.shl (i32.sub (i32.reinterpret_f32 (f32.add (f32.add (f32.add (f32x4.extract_lane 0 (local.get $x)) (f32x4.extract_lane 1 (local.get $x))) (f32x4.extract_lane 2 (local.get $x))) (f32.const 0x1p23))) (i32.const 0x4b000000)) (i32.const 2)))
    (i32.store offset=0x38d9780 (local.get $c) (i32.add (i32.load offset=0x38d9780 (local.get $c)) (i32.const 1)))
    (br_if $count (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  ;; where each cell's begin: the sum of all before it, four cells together
  (local.set $c (i32.const 0))
  (loop $cells
    (local.set $x (v128.load offset=0x38d9780 (local.get $c)))
    (local.set $x (i32x4.add (local.get $x) (i8x16.shuffle 0 1 2 3 16 17 18 19 20 21 22 23 24 25 26 27 (v128.const i64x2 0 0) (local.get $x)))) (local.set $x (i32x4.add (local.get $x) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (v128.const i64x2 0 0) (local.get $x))))
    (v128.store offset=0x38d9780 (local.get $c) (i32x4.add (local.get $sum) (i8x16.shuffle 0 1 2 3 16 17 18 19 20 21 22 23 24 25 26 27 (v128.const i64x2 0 0) (local.get $x))))
    (local.set $sum (i32x4.add (local.get $sum) (i8x16.shuffle 12 13 14 15 12 13 14 15 12 13 14 15 12 13 14 15 (local.get $x) (local.get $x))))
    (br_if $cells (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 16))) (local.get $end))))
  (local.set $i (i32.const 0))
  (loop $lay (local.set $a (i32.shl (local.get $i) (i32.const 4)))
    (local.set $sum (v128.load offset=0x214000 (local.get $a))) (local.set $x (f32x4.mul (f32x4.floor (local.get $sum)) (v128.load (i32.const 0x1d000))))
    (local.set $c (i32.shl (i32.sub (i32.reinterpret_f32 (f32.add (f32.add (f32.add (f32x4.extract_lane 0 (local.get $x)) (f32x4.extract_lane 1 (local.get $x))) (f32x4.extract_lane 2 (local.get $x))) (f32.const 0x1p23))) (i32.const 0x4b000000)) (i32.const 2)))
    (local.set $k (i32.load offset=0x38d9780 (local.get $c))) (i32.store offset=0x38d9780 (local.get $c) (i32.add (local.get $k) (i32.const 1)))
    (v128.store offset=0x6c48c0 (i32.shl (local.get $k) (i32.const 4)) (local.get $sum)) (v128.store offset=0x844a00 (i32.shl (local.get $k) (i32.const 4)) (v128.load offset=0x394140 (local.get $a)))
    (i32.store8 offset=0xa84dc0 (local.get $k) (i32.load8_u offset=0x5d4500 (local.get $i))) (i32.store8 offset=0xa9cf00 (local.get $k) (i32.load8_u offset=0x5ec640 (local.get $i)))
    (local.set $k (i32.shl (local.get $k) (i32.const 2))) (local.set $a (i32.shl (local.get $i) (i32.const 2)))
    (i32.store offset=0x9c4b40 (local.get $k) (i32.load offset=0x514280 (local.get $a))) (i32.store offset=0xa24c80 (local.get $k) (i32.load offset=0x5743c0 (local.get $a)))
    (br_if $lay (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (call $tidy_back (i32.const 0x6c48c0) (i32.const 0x214000) (i32.shl (local.get $n) (i32.const 4))) (call $tidy_back (i32.const 0x844a00) (i32.const 0x394140) (i32.shl (local.get $n) (i32.const 4)))
  (call $tidy_back (i32.const 0x9c4b40) (i32.const 0x514280) (i32.shl (local.get $n) (i32.const 2))) (call $tidy_back (i32.const 0xa24c80) (i32.const 0x5743c0) (i32.shl (local.get $n) (i32.const 2)))
  (call $tidy_back (i32.const 0xa84dc0) (i32.const 0x5d4500) (local.get $n)) (call $tidy_back (i32.const 0xa9cf00) (i32.const 0x5ec640) (local.get $n)))
