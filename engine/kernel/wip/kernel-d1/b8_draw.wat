;; b8_draw.wat -- DRAW_ABI.md sections 1 to 4: the tier-independent draw buffer.
;; DRAWBUF (65536 records of 52 bytes, R2) and DRAWTAB (up to 64 rows of 24 bytes, R3, with the R11 scratch at
;; +0x600) are the regions of 00_memory.wat. The state is mutable globals, not in the memory image (R11).
;; Internal: $draw_begin $draw_put $draw_end $draw_tile $draw_row $draw_admit $draw_tagged. Exported: draw_ptr
;; draw_tab draw_count draw_rows draw_refusals draw_dropped draw_skipped draw_zeroed draw_digest draw_set_cap,
;; the two test exports draw_test_put and draw_test_two_tiles, and one <p>_draw_build per existing tier.
;; No import, no memory.grow, no bulk memory: zero and copy are i64 load/store loops.

;; R11: the build state. COUNT = records written, TAKEN = records admitted ("taken", R8), ROWS = rows written,
;; REFUSALS = rejected draw_set_cap calls (zeroed only at instantiation), DROPPED = refused for the cap,
;; SKIPPED = bad kind (R9), ZEROED = non-finite fields zeroed by $draw_put (R10), CAP = the per-build budget
;; (R8; default 65536; $draw_begin leaves it), T = tagged records of the whole build still to come.
(global $DRAW_COUNT    (mut i32) (i32.const 0))
(global $DRAW_TAKEN    (mut i32) (i32.const 0))
(global $DRAW_ROWS     (mut i32) (i32.const 0))
(global $DRAW_REFUSALS (mut i32) (i32.const 0))
(global $DRAW_DROPPED  (mut i32) (i32.const 0))
(global $DRAW_SKIPPED  (mut i32) (i32.const 0))
(global $DRAW_ZEROED   (mut i32) (i32.const 0))
(global $DRAW_CAP      (mut i32) (i32.const 65536))
(global $DRAW_T        (mut i32) (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; section 2: a build. $draw_begin zeroes count, taken, rows, dropped, skipped, zeroed; the cap and the
;; refusals stay; T = t_total (the tagged records of the WHOLE build).
(func $draw_begin (param $t_total i32)
  (global.set $DRAW_COUNT (i32.const 0))
  (global.set $DRAW_TAKEN (i32.const 0))
  (global.set $DRAW_ROWS (i32.const 0))
  (global.set $DRAW_DROPPED (i32.const 0))
  (global.set $DRAW_SKIPPED (i32.const 0))
  (global.set $DRAW_ZEROED (i32.const 0))
  (global.set $DRAW_T (local.get $t_total)))

;; section 2: end of a build. Rows are counted by $draw_row as they are appended, so $DRAW_ROWS is already
;; final; every gate reads it only after this call.
(func $draw_end)

;; R3: append one 24-byte row at DRAWTAB + rows*24 (tile u64 @0, first u32 @8, count u32 @12, layer 0 @16,
;; screen 0 @17, kind @18, pinned @19, coarse @20, pad zero @21..23) and bump rows.
(func $draw_row (param $tile i64) (param $kind i32) (param $pinned i32) (param $coarse i32)
                (param $first i32) (param $count i32)
  (local $p i32)
  (local.set $p (i32.add (global.get $DRAWTAB) (i32.mul (global.get $DRAW_ROWS) (i32.const 24))))
  (i64.store (local.get $p) (local.get $tile))
  (i32.store offset=8 (local.get $p) (local.get $first))
  (i32.store offset=12 (local.get $p) (local.get $count))
  ;; bytes 16..19 = layer 0, screen 0, kind, pinned; bytes 20..23 = coarse, 0, 0, 0
  (i32.store offset=16 (local.get $p)
    (i32.or
      (i32.shl (i32.and (local.get $kind) (i32.const 255)) (i32.const 16))
      (i32.shl (i32.and (local.get $pinned) (i32.const 255)) (i32.const 24))))
  (i32.store offset=20 (local.get $p) (i32.and (local.get $coarse) (i32.const 255)))
  (global.set $DRAW_ROWS (i32.add (global.get $DRAW_ROWS) (i32.const 1))))

;; R8, "$draw_tagged": the tagged records (tag != 0, kind in 1..10) of n records at src; a counting scan, no
;; writes. R9: a bad kind is ignored.
(func $draw_tagged (param $src i32) (param $n i32) (result i32)
  (local $i i32) (local $rec i32) (local $c i32)
  (block $done
    (loop $next
      (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $rec (i32.add (local.get $src) (i32.mul (local.get $i) (i32.const 52))))
      (if (i32.and
            (i32.ne (i32.load offset=44 (local.get $rec)) (i32.const 0))
            (i32.lt_u (i32.sub (i32.load8_u offset=48 (local.get $rec)) (i32.const 1)) (i32.const 10)))
        (then (local.set $c (i32.add (local.get $c) (i32.const 1)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (local.get $c))

;; R8 / R9 "$draw_admit(tag, kind) -> i32", in the contract's order: (1) kind outside 1..10: skipped += 1,
;; return 0, nothing else; (2) the cap test with T as it stood BEFORE this record: tagged iff taken < cap,
;; untagged iff taken + T < cap; (3) a tagged record (valid kind) then decrements T; (4) admitted: taken += 1,
;; return 1; else dropped += 1, return 0.
(func $draw_admit (param $tag i32) (param $kind i32) (result i32)
  (local $ok i32) (local $tagged i32)
  (if (i32.ge_u (i32.sub (local.get $kind) (i32.const 1)) (i32.const 10))
    (then
      (global.set $DRAW_SKIPPED (i32.add (global.get $DRAW_SKIPPED) (i32.const 1)))
      (return (i32.const 0))))
  (local.set $tagged (i32.ne (local.get $tag) (i32.const 0)))
  (if (local.get $tagged)
    (then (local.set $ok (i32.lt_s (global.get $DRAW_TAKEN) (global.get $DRAW_CAP))))
    (else (local.set $ok
      (i32.lt_s (i32.add (global.get $DRAW_TAKEN) (global.get $DRAW_T)) (global.get $DRAW_CAP)))))
  (if (local.get $tagged)
    (then (global.set $DRAW_T (i32.sub (global.get $DRAW_T) (i32.const 1)))))
  (if (local.get $ok)
    (then
      (global.set $DRAW_TAKEN (i32.add (global.get $DRAW_TAKEN) (i32.const 1)))
      (return (i32.const 1))))
  (global.set $DRAW_DROPPED (i32.add (global.get $DRAW_DROPPED) (i32.const 1)))
  (i32.const 0))

;; R10: store f32 demote(v) at addr; if the demoted value x has x - x != 0 (NaN, +-inf) store 0.0 and bump
;; draw_zeroed (one per field).
(func $draw_pf (param $addr i32) (param $v f64)
  (local $d f32)
  (local.set $d (f32.demote_f64 (local.get $v)))
  (if (f32.ne (f32.sub (local.get $d) (local.get $d)) (f32.const 0.0))
    (then
      (f32.store (local.get $addr) (f32.const 0.0))
      (global.set $DRAW_ZEROED (i32.add (global.get $DRAW_ZEROED) (i32.const 1))))
    (else (f32.store (local.get $addr) (local.get $d)))))

;; R1 + R10: the seventh writer. One 52-byte record at DRAWBUF + count*52, zero-filled first, fields in the
;; order pos, size, aux, angle (R10 tests each after demotion); rgba is one i32 whose byte 0 is r (@40).
;; Returns 0 and writes nothing when count >= 65536 (defence in depth, R8), else bumps count and returns 1.
(func $draw_put (param $kind i32) (param $tag i32) (param $flags i32) (param $detail i32) (param $variant i32)
                (param $rgba i32)
                (param $px f64) (param $py f64) (param $pz f64)
                (param $sx f64) (param $sy f64) (param $sz f64)
                (param $ax f64) (param $ay f64) (param $az f64) (param $angle f64)
                (result i32)
  (local $p i32)
  (if (i32.ge_u (global.get $DRAW_COUNT) (i32.const 65536)) (then (return (i32.const 0))))
  (local.set $p
    (i32.add (global.get $DRAWBUF) (i32.mul (global.get $DRAW_COUNT) (i32.const 52))))
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  (call $draw_pf (local.get $p) (local.get $px))
  (call $draw_pf (i32.add (local.get $p) (i32.const 4)) (local.get $py))
  (call $draw_pf (i32.add (local.get $p) (i32.const 8)) (local.get $pz))
  (call $draw_pf (i32.add (local.get $p) (i32.const 12)) (local.get $sx))
  (call $draw_pf (i32.add (local.get $p) (i32.const 16)) (local.get $sy))
  (call $draw_pf (i32.add (local.get $p) (i32.const 20)) (local.get $sz))
  (call $draw_pf (i32.add (local.get $p) (i32.const 24)) (local.get $ax))
  (call $draw_pf (i32.add (local.get $p) (i32.const 28)) (local.get $ay))
  (call $draw_pf (i32.add (local.get $p) (i32.const 32)) (local.get $az))
  (call $draw_pf (i32.add (local.get $p) (i32.const 36)) (local.get $angle))
  (i32.store offset=40 (local.get $p) (local.get $rgba))
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (local.get $kind))
  (i32.store8 offset=49 (local.get $p) (local.get $detail))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  (i32.store8 offset=51 (local.get $p) (local.get $variant))
  (global.set $DRAW_COUNT (i32.add (global.get $DRAW_COUNT) (i32.const 1)))
  (i32.const 1))

;; section 2 "$draw_tile passes", R4 (split and order), R8 (admit), R11 (scratch at DRAWTAB + 0x600, cell
;; kind*2 + pinned, 4 bytes: cnt +0x000, start +0x080, fill +0x100). pinned = tile coarse and flags bit 0.
;; Pass 1 zeroes the scratch, saves (TAKEN, T, DROPPED, SKIPPED), counts cnt per admitted record, restores the
;; four. Pass 2 appends a row for every cell with cnt > 0, kind 1..10 then pinned 0, 1 (cell order), first =
;; COUNT + running sum, start = first; a pinned row has coarse 0, an ordinary row the tile's coarse bit.
;; Pass 3 runs the same selection again and copies each admitted record's 52 bytes (six i64 and one i32)
;; to DRAWBUF + (start + fill)*52; fill, TAKEN (inside $draw_admit) and COUNT advance.
(func $draw_tile (param $src i32) (param $n i32) (param $tile i64) (param $coarse i32)
  (local $sc i32) (local $i i32) (local $rec i32) (local $kind i32) (local $pinned i32) (local $a i32)
  (local $sTaken i32) (local $sT i32) (local $sDrop i32) (local $sSkip i32)
  (local $c i32) (local $run i32) (local $first i32) (local $dst i32)
  (local.set $coarse (i32.ne (local.get $coarse) (i32.const 0)))
  (local.set $sc (i32.add (global.get $DRAWTAB) (i32.const 0x600)))
  ;; pass 1: zero the 0x200 scratch bytes
  (block $z
    (loop $zl
      (br_if $z (i32.ge_u (local.get $i) (i32.const 0x200)))
      (i64.store (i32.add (local.get $sc) (local.get $i)) (i64.const 0))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br $zl)))
  (local.set $sTaken (global.get $DRAW_TAKEN))
  (local.set $sT (global.get $DRAW_T))
  (local.set $sDrop (global.get $DRAW_DROPPED))
  (local.set $sSkip (global.get $DRAW_SKIPPED))
  (local.set $i (i32.const 0))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $rec (i32.add (local.get $src) (i32.mul (local.get $i) (i32.const 52))))
      (local.set $kind (i32.load8_u offset=48 (local.get $rec)))
      (if (call $draw_admit (i32.load offset=44 (local.get $rec)) (local.get $kind))
        (then
          (local.set $pinned
            (i32.and (local.get $coarse) (i32.and (i32.load8_u offset=50 (local.get $rec)) (i32.const 1))))
          (local.set $a
            (i32.add (local.get $sc)
              (i32.shl (i32.add (i32.shl (local.get $kind) (i32.const 1)) (local.get $pinned)) (i32.const 2))))
          (i32.store (local.get $a) (i32.add (i32.load (local.get $a)) (i32.const 1)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l1)))
  (global.set $DRAW_TAKEN (local.get $sTaken))
  (global.set $DRAW_T (local.get $sT))
  (global.set $DRAW_DROPPED (local.get $sDrop))
  (global.set $DRAW_SKIPPED (local.get $sSkip))
  ;; pass 2: cells 2..21 are kind 1 pinned 0 .. kind 10 pinned 1, in row order
  (local.set $i (i32.const 2))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $i) (i32.const 22)))
      (local.set $c (i32.load (i32.add (local.get $sc) (i32.shl (local.get $i) (i32.const 2)))))
      (if (i32.gt_u (local.get $c) (i32.const 0))
        (then
          (local.set $first (i32.add (global.get $DRAW_COUNT) (local.get $run)))
          (i32.store offset=0x80 (i32.add (local.get $sc) (i32.shl (local.get $i) (i32.const 2)))
            (local.get $first))
          (call $draw_row (local.get $tile)
            (i32.shr_u (local.get $i) (i32.const 1))
            (i32.and (local.get $i) (i32.const 1))
            (i32.and (local.get $coarse) (i32.eqz (i32.and (local.get $i) (i32.const 1))))
            (local.get $first) (local.get $c))
          (local.set $run (i32.add (local.get $run) (local.get $c)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l2)))
  ;; pass 3: the copy run
  (local.set $i (i32.const 0))
  (block $d3
    (loop $l3
      (br_if $d3 (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $rec (i32.add (local.get $src) (i32.mul (local.get $i) (i32.const 52))))
      (local.set $kind (i32.load8_u offset=48 (local.get $rec)))
      (if (call $draw_admit (i32.load offset=44 (local.get $rec)) (local.get $kind))
        (then
          (local.set $pinned
            (i32.and (local.get $coarse) (i32.and (i32.load8_u offset=50 (local.get $rec)) (i32.const 1))))
          (local.set $a
            (i32.add (local.get $sc)
              (i32.shl (i32.add (i32.shl (local.get $kind) (i32.const 1)) (local.get $pinned)) (i32.const 2))))
          (local.set $dst
            (i32.add (global.get $DRAWBUF)
              (i32.mul
                (i32.add (i32.load offset=0x80 (local.get $a)) (i32.load offset=0x100 (local.get $a)))
                (i32.const 52))))
          (i32.store offset=0x100 (local.get $a) (i32.add (i32.load offset=0x100 (local.get $a)) (i32.const 1)))
          (i64.store (local.get $dst) (i64.load (local.get $rec)))
          (i64.store offset=8 (local.get $dst) (i64.load offset=8 (local.get $rec)))
          (i64.store offset=16 (local.get $dst) (i64.load offset=16 (local.get $rec)))
          (i64.store offset=24 (local.get $dst) (i64.load offset=24 (local.get $rec)))
          (i64.store offset=32 (local.get $dst) (i64.load offset=32 (local.get $rec)))
          (i64.store offset=40 (local.get $dst) (i64.load offset=40 (local.get $rec)))
          (i32.store offset=48 (local.get $dst) (i32.load offset=48 (local.get $rec)))
          (global.set $DRAW_COUNT (i32.add (global.get $DRAW_COUNT) (i32.const 1)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l3))))

;; a whole one-tile copy build of n records at src (every existing tier): begin, tile, end; returns count.
(func $draw_copy_build (param $src i32) (param $n i32) (param $tile i64) (param $coarse i32) (result i32)
  (call $draw_begin (call $draw_tagged (local.get $src) (local.get $n)))
  (call $draw_tile (local.get $src) (local.get $n) (local.get $tile) (local.get $coarse))
  (call $draw_end)
  (global.get $DRAW_COUNT))

;; ---------------------------------------------------------------------------------------------
;; section 2: the shared exports

(func (export "draw_ptr") (result i32) (global.get $DRAWBUF))
(func (export "draw_tab") (result i32) (global.get $DRAWTAB))
(func (export "draw_count") (result i32) (global.get $DRAW_COUNT))
(func (export "draw_rows") (result i32) (global.get $DRAW_ROWS))
(func (export "draw_refusals") (result i32) (global.get $DRAW_REFUSALS))
(func (export "draw_dropped") (result i32) (global.get $DRAW_DROPPED))
(func (export "draw_skipped") (result i32) (global.get $DRAW_SKIPPED))
(func (export "draw_zeroed") (result i32) (global.get $DRAW_ZEROED))

;; R8: 1 <= n <= 65536 stores n and returns 1; otherwise changes nothing, bumps draw_refusals, returns 0.
(func (export "draw_set_cap") (param $n i32) (result i32)
  (if (i32.and (i32.ge_s (local.get $n) (i32.const 1)) (i32.le_s (local.get $n) (i32.const 65536)))
    (then
      (global.set $DRAW_CAP (local.get $n))
      (return (i32.const 1))))
  (global.set $DRAW_REFUSALS (i32.add (global.get $DRAW_REFUSALS) (i32.const 1)))
  (i32.const 0))

;; R5: FNV-1a 64 over len bytes at p, from h.
(func $draw_fnv (param $h i64) (param $p i32) (param $len i32) (result i64)
  (local $end i32)
  (local.set $end (i32.add (local.get $p) (local.get $len)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (local.get $p)))
          (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; R5: h = 0xcbf29ce484222325; for each row in table order fold tile (8 bytes LE), kind (1 byte), count
;; (4 bytes LE), then the count*52 bytes at DRAWBUF + first*52. Zero rows: the basis.
(func (export "draw_digest") (result i64)
  (local $h i64) (local $r i32) (local $row i32) (local $cnt i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $r) (global.get $DRAW_ROWS)))
      (local.set $row (i32.add (global.get $DRAWTAB) (i32.mul (local.get $r) (i32.const 24))))
      (local.set $cnt (i32.load offset=12 (local.get $row)))
      (local.set $h (call $draw_fnv (local.get $h) (local.get $row) (i32.const 8)))
      (local.set $h (call $draw_fnv (local.get $h) (i32.add (local.get $row) (i32.const 18)) (i32.const 1)))
      (local.set $h (call $draw_fnv (local.get $h) (i32.add (local.get $row) (i32.const 12)) (i32.const 4)))
      (local.set $h
        (call $draw_fnv (local.get $h)
          (i32.add (global.get $DRAWBUF) (i32.mul (i32.load offset=8 (local.get $row)) (i32.const 52)))
          (i32.mul (local.get $cnt) (i32.const 52))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; ---------------------------------------------------------------------------------------------
;; section 2: the test surface

;; draw_test_put: begin(0), one record through $draw_put (fields pos, size, aux, angle; rgba 255 x4, tag 0,
;; detail 0, flags 0, variant 0), its row (tile, kind, pinned 0, coarse 0, first 0, count 1), end; returns 1.
;; Returns 0 and writes nothing (rows 0) when kind is outside 1..10; the guards count >= cap and rows > 60
;; cannot fire after its own begin.
(func (export "draw_test_put") (param $kind i32) (param $tile i64)
  (param $px f64) (param $py f64) (param $pz f64)
  (param $sx f64) (param $sy f64) (param $sz f64)
  (param $ax f64) (param $ay f64) (param $az f64) (param $angle f64) (result i32)
  (call $draw_begin (i32.const 0))
  (if (i32.ge_u (i32.sub (local.get $kind) (i32.const 1)) (i32.const 10)) (then (return (i32.const 0))))
  (if (i32.ge_s (global.get $DRAW_COUNT) (global.get $DRAW_CAP)) (then (return (i32.const 0))))
  (if (i32.gt_s (global.get $DRAW_ROWS) (i32.const 60)) (then (return (i32.const 0))))
  (if (i32.eqz
        (call $draw_put (local.get $kind) (i32.const 0) (i32.const 0) (i32.const 0) (i32.const 0)
          (i32.const -1)
          (local.get $px) (local.get $py) (local.get $pz)
          (local.get $sx) (local.get $sy) (local.get $sz)
          (local.get $ax) (local.get $ay) (local.get $az) (local.get $angle)))
    (then (return (i32.const 0))))
  (call $draw_row (local.get $tile) (local.get $kind) (i32.const 0) (i32.const 0) (i32.const 0) (i32.const 1))
  (call $draw_end)
  (i32.const 1))

;; 1 iff n records at src may not be copied by draw_test_two_tiles: n < 0 (signed); or, for n > 0, in 64 bits
;; with src UNSIGNED: src + 52n > 0x2260000 (the end of the ABI's pages; since SPEC_A1 the memory ends at
;; 0x25B0000, and a source in A1's region is still refused, which is also what A1 needs), or src < 0x2250800 and src + 52n > 0x1F10000
;; (the half-open source range meets [DRAWBUF, DRAWTAB + 0x800)). An n = 0 source is always accepted.
(func $draw_srcbad (param $src i32) (param $n i32) (result i32)
  (local $e i64)
  (if (i32.lt_s (local.get $n) (i32.const 0)) (then (return (i32.const 1))))
  (if (i32.eqz (local.get $n)) (then (return (i32.const 0))))
  (local.set $e
    (i64.add (i64.extend_i32_u (local.get $src))
             (i64.mul (i64.extend_i32_s (local.get $n)) (i64.const 52))))
  (i32.or
    (i64.gt_u (local.get $e) (i64.const 0x2260000))
    (i32.and
      (i64.lt_u (i64.extend_i32_u (local.get $src)) (i64.const 0x2250800))
      (i64.gt_u (local.get $e) (i64.const 0x1F10000)))))

;; draw_test_two_tiles: the checks first; on refusal count = rows = 0 BEFORE returning -1, nothing else
;; changes. Else begin(tagged(src0,n0) + tagged(src1,n1)), tile 0x4BF0, tile 0x4BF1 (coarse 0), end; returns count.
(func (export "draw_test_two_tiles") (param $src0 i32) (param $n0 i32) (param $src1 i32) (param $n1 i32)
  (result i32)
  (if (i32.or (call $draw_srcbad (local.get $src0) (local.get $n0))
              (call $draw_srcbad (local.get $src1) (local.get $n1)))
    (then
      (global.set $DRAW_COUNT (i32.const 0))
      (global.set $DRAW_ROWS (i32.const 0))
      (return (i32.const -1))))
  (call $draw_begin
    (i32.add (call $draw_tagged (local.get $src0) (local.get $n0))
             (call $draw_tagged (local.get $src1) (local.get $n1))))
  (call $draw_tile (local.get $src0) (local.get $n0) (i64.const 0x4BF0) (i32.const 0))
  (call $draw_tile (local.get $src1) (local.get $n1) (i64.const 0x4BF1) (i32.const 0))
  (call $draw_end)
  (global.get $DRAW_COUNT))

;; ---------------------------------------------------------------------------------------------
;; section 3: the existing tiers (copy paths; S2's pass 3 is the kind partition). A tier's native region,
;; count word and coarse word are read exactly as the table says; no native byte is written.

;; S0: MARKS, mark_count @56, tile 0x4B00, coarse = state @44
(func (export "s0_draw_build") (result i32)
  (call $draw_copy_build (global.get $MARKS) (i32.load (i32.const 56)) (i64.const 0x4B00)
    (i32.load (i32.const 44))))

;; S1 and S1P: MARKS3, mark_count3 @160, tile 0x4B01, coarse = state3 @136
(func (export "w3_draw_build") (result i32)
  (call $draw_copy_build (global.get $MARKS3) (i32.load (i32.const 160)) (i64.const 0x4B01)
    (i32.load (i32.const 136))))

;; S2: MARKS2, mark_count2 @224, tile 0x4B02, coarse = state2 @200
(func (export "g_draw_build") (result i32)
  (call $draw_copy_build (global.get $MARKS2) (i32.load (i32.const 224)) (i64.const 0x4B02)
    (i32.load (i32.const 200))))

;; S3: MARKS3N, mark_count3n @264, tile 0x4B03, coarse constant 1
(func (export "n_draw_build") (result i32)
  (call $draw_copy_build (global.get $MARKS3N) (i32.load (i32.const 264)) (i64.const 0x4B03)
    (i32.const 1)))

;; S4: MARKS4, mark_count4 @372, tile 0x4B04, coarse constant 0
(func (export "a_draw_build") (result i32)
  (call $draw_copy_build (global.get $MARKS4) (i32.load (i32.const 372)) (i64.const 0x4B04)
    (i32.const 0)))

;; S1R: MARKS1R, mark_count1r = HEAD1R @20, tile 0x4B05, coarse = state1r = HEAD1R @16
(func (export "r1_draw_build") (result i32)
  (call $draw_copy_build (global.get $MARKS1R) (i32.load offset=20 (global.get $HEAD1R)) (i64.const 0x4B05)
    (i32.load offset=16 (global.get $HEAD1R))))
