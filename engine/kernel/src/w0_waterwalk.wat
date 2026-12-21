;; =====================================================================================================
;; w0_waterwalk.wat -- tier W0, the walk's frames read as a fluid.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Each cell of a box holds water: a mass and a momentum. Once a beat the cell's reader writes how much of
;;   that water goes to each of the beat's places (the read), and the water travels there (the travel).
;;   The places and their shares come from the walk's frames: three frames turned one place each, five hops
;;   a frame. One arm takes each frame's places independently (343 places), one composes the three frames
;;   first (336 places), one also carries the stress from beat to beat, and a control uses the textbook
;;   lattice of 19 places. The kernel moves the whole box one beat at a time.
;;
;; WHY IT EXISTS.
;;   WATER-WALK-1, the 1 km water cube's water computed by the walk itself
;;   (conformance/water_observatory/WATER_WALK1_PREREG.md): the instrument of its lines A, B, V, C, CH, C2,
;;   D, D2 and E. Gates G3 (bit for bit with the referee and the WGSL layout), G4 (the occupations' sign),
;;   G6 (reduced boxes) and G7 (counts) read it; conformance/water_observatory/water_walk1/gates.mjs runs
;;   them and read.mjs takes the reads.
;;
;; LADDER AND STRAIGHT LINE.
;;   No rung; the water cube page (docs/water-cube/) is its scene. Straight line steps 1 and 2 (one cell a
;;   frame; three turned frames make a beat, the directions alike on the beat).
;;
;; LEAN.
;;   CubeWalk.lean, `frame_fourteen` and `frame_shares`: a frame's fourteen places and their shares, from
;;   which the host's place table is built (the referee builds it; this file reads it).
;;   Read.lean, `read_mixture`: a read is the mixture of nothing and the half-turn, the relaxation's form
;;   that $ww_site_flow's equilibrium writes at keep 0. ReadStack.lean, `fresh_three_thirds`: CARRY's keep.
;;
;; SPEC.    WATER_WALK1_PREREG.md section 4 (the carrier WW-B, exactly) and section 8 (the instrument).
;; REFEREE. engine/crates/holon-kernel-ref/src/water_walk.rs: `water_walk::beat` (site_beat's operation
;;          list) for ww_beat and ww_run; `water_walk::Grid` for the header's sizes and flags. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory_ww.wat).
;;   $HEADWW 0x0000, 256 bytes, the header, byte offsets:
;;     regime 0 i32 (1), nx 4 i32, ny 8 i32, nz 12 i32 (box sizes, 1 to 130), np 16 i32 (places, 1 to 343),
;;     nv 20 i32 (numbers a site holds: 4, or 10 on CARRY), flags 24 i32 (1 walls, 2 force, 4 sites in
;;     reverse order, 8 carry), cur 28 i32 (0: the state is in BUFA, 1: in BUFB), gforce 32 f64 (the
;;     force, cells a beat squared), keep 40 f64 (CARRY's E), S 48..95 f64 x 6 (S_ab over the pairs xx, xy,
;;     xz, yy, yz, zz), sitebeats 96 i64 (site-beats computed since setup, gate G7), gmin 104 f64 (the least
;;     f_c / W_c formed since setup, gate G4), beats 112 i64, refusal 120 i32 (ww_setup's last code).
;;   $WRAPWW 0x0100: offx 0, offy 544, offz 1088, flipz 1632, each 136 i32 indexed by t = coordinate -
;;     place component + 3: the source's x, its y times nx, its z times nx ny, and 1 where the source was
;;     mirrored across a wall.
;;   $PLACESWW 0x1000: np records of 168 bytes, the places in the lexicographic order of (c_x, c_y, c_z):
;;     cx 0 i32, cy 4 i32, cz 8 i32, (pad 12), W 16 f64, K 24/32/40 f64 (the binary64 nearest c_i/S_ii),
;;     cf 48/56/64 f64 (c_i), V 72..119 f64 x 6 (CARRY: nearest G+ h(c)), P 120..167 f64 x 6 (c_a c_b).
;;   $BUFAWW, $BUFBWW: nx ny nz sites of nv f64 each, x fastest, then y, then z; a site's numbers in the
;;     order rho, j_x, j_y, j_z (and on CARRY Pi_xx, Pi_xy, Pi_xz, Pi_yy, Pi_yz, Pi_zz).
;;
;; CALLS.     none.
;; CALLED BY. the host (conformance/water_observatory/water_walk1/ww_lib.mjs).
;; EXPORTS.   ww_setup, ww_beat, ww_run (and memory, from 00_memory_ww.wat).
;; CERTIFIED. conformance/water_observatory/water_walk1/: the gate records of G3, G4, G6, G7 and their
;;            plants; kernel_ww.wasm's sha256 in each record.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   For one destination site: every accumulator from +0.0; the places in the table's order; for each,
;;   g = rho, then g + (K_i * j_i) for i = x, y, z with c_i nonzero; on CARRY q = V_0 * Pi_0, then
;;   q + (V_m * Pi_m) for m = 1 to 5, then g + (E * q); f = W * g; rho + f; then j_i + (cf_i * f) for c_i
;;   nonzero; on CARRY Q_m + (P_m * f) for each pair with both components nonzero. After the places, on
;;   CARRY Pi_m = Q_m - (rho * S_m); under the force j_z - (rho * gforce). No fused multiply-add. Each site
;;   reads only the source copy, so the order of sites does not change a bit (gate: every run twice).
;;
;; CONSTANTS.  168 (bytes a place record), 136 (entries a wrap table: a size of at most 130 plus 6), 544
;;             (= 136 x 4), 0x4000000 (bytes a state copy), 32 and 80 (bytes a site: 4 or 10 f64).
;; =====================================================================================================

;; $ww_setup() -> i32: checks the header and fills the wrap tables (stake section 4: the grid, periodic
;; unless a wall is named; walls specular at z = -1/2 and z = nz - 1/2, by images). Resets the counters.
;; Result: 0, or the refusal: 1 a size outside 1 to 130, 2 nv not 4 or 10, 3 np outside 1 to 343, 4 the
;; state larger than a copy, 5 the carry flag and nv disagree, 6 walls on CARRY, 7 walls with nz < 3.
;; Reads: header sizes, np, nv, flags.  Writes: the wrap tables, cur, sitebeats, gmin, beats, refusal.
;; Must not break: a mirrored source is within the box after one reflection (nz >= 3, |c_z| <= 3).
(func $ww_setup (export "ww_setup") (result i32)
  (local $nx i32) (local $ny i32) (local $nz i32) (local $nv i32) (local $np i32) (local $flags i32)
  (local $code i32) (local $t i32) (local $v i32) (local $w i32) (local $flip i32)
  (local.set $nx (i32.load offset=4 (global.get $HEADWW)))    ;; nx
  (local.set $ny (i32.load offset=8 (global.get $HEADWW)))    ;; ny
  (local.set $nz (i32.load offset=12 (global.get $HEADWW)))   ;; nz
  (local.set $np (i32.load offset=16 (global.get $HEADWW)))   ;; np
  (local.set $nv (i32.load offset=20 (global.get $HEADWW)))   ;; nv
  (local.set $flags (i32.load offset=24 (global.get $HEADWW))) ;; flags
  (block $checked
    ;; 1. the sizes: 1 to 130 each (a wrap table holds a size plus 6 entries, 136 at most)
    (if (i32.or (i32.or (i32.or (i32.lt_s (local.get $nx) (i32.const 1)) (i32.gt_s (local.get $nx) (i32.const 130)))
                        (i32.or (i32.lt_s (local.get $ny) (i32.const 1)) (i32.gt_s (local.get $ny) (i32.const 130))))
                (i32.or (i32.lt_s (local.get $nz) (i32.const 1)) (i32.gt_s (local.get $nz) (i32.const 130))))
      (then (local.set $code (i32.const 1)) (br $checked)))
    (if (i32.and (i32.ne (local.get $nv) (i32.const 4)) (i32.ne (local.get $nv) (i32.const 10)))
      (then (local.set $code (i32.const 2)) (br $checked)))
    (if (i32.or (i32.lt_s (local.get $np) (i32.const 1)) (i32.gt_s (local.get $np) (i32.const 343)))
      (then (local.set $code (i32.const 3)) (br $checked)))
    ;; 2. the state fits a copy: nx ny nz nv 8 <= 0x4000000 (sizes are at most 130, so the product fits i64)
    (if (i64.gt_u (i64.mul (i64.mul (i64.extend_i32_u (i32.mul (local.get $nx) (local.get $ny)))
                                    (i64.extend_i32_u (local.get $nz)))
                           (i64.extend_i32_u (i32.shl (local.get $nv) (i32.const 3))))
                  (i64.const 0x4000000))
      (then (local.set $code (i32.const 4)) (br $checked)))
    (if (i32.ne (i32.ne (i32.and (local.get $flags) (i32.const 8)) (i32.const 0))
                (i32.eq (local.get $nv) (i32.const 10)))
      (then (local.set $code (i32.const 5)) (br $checked)))
    (if (i32.and (i32.ne (i32.and (local.get $flags) (i32.const 8)) (i32.const 0))
                 (i32.ne (i32.and (local.get $flags) (i32.const 1)) (i32.const 0)))
      (then (local.set $code (i32.const 6)) (br $checked)))
    (if (i32.and (i32.ne (i32.and (local.get $flags) (i32.const 1)) (i32.const 0))
                 (i32.lt_s (local.get $nz) (i32.const 3)))
      (then (local.set $code (i32.const 7)) (br $checked)))
    ;; 3. the wrap tables: entry t is the coordinate t - 3 brought into the box
    (local.set $t (i32.const 0))
    (block $done
      (loop $entry
        (br_if $done (i32.ge_s (local.get $t) (i32.const 136)))
        (local.set $v (i32.sub (local.get $t) (i32.const 3)))
        ;; x, periodic: ((v rem nx) + nx) rem nx
        (i32.store offset=0 (i32.add (global.get $WRAPWW) (i32.shl (local.get $t) (i32.const 2)))
          (i32.rem_s (i32.add (i32.rem_s (local.get $v) (local.get $nx)) (local.get $nx)) (local.get $nx)))
        ;; y, periodic, times nx
        (i32.store offset=544 (i32.add (global.get $WRAPWW) (i32.shl (local.get $t) (i32.const 2)))
          (i32.mul (local.get $nx)
            (i32.rem_s (i32.add (i32.rem_s (local.get $v) (local.get $ny)) (local.get $ny)) (local.get $ny))))
        ;; z: mirrored across the walls (-1 - v below, 2 nz - 1 - v above) or periodic; times nx ny
        (local.set $flip (i32.const 0))
        (if (i32.and (local.get $flags) (i32.const 1))
          (then
            (if (i32.lt_s (local.get $v) (i32.const 0))
              (then (local.set $w (i32.sub (i32.const -1) (local.get $v))) (local.set $flip (i32.const 1)))
              (else
                (if (i32.ge_s (local.get $v) (local.get $nz))
                  (then (local.set $w (i32.sub (i32.sub (i32.shl (local.get $nz) (i32.const 1)) (i32.const 1)) (local.get $v)))
                        (local.set $flip (i32.const 1)))
                  (else (local.set $w (local.get $v)))))))
          (else
            (local.set $w (i32.rem_s (i32.add (i32.rem_s (local.get $v) (local.get $nz)) (local.get $nz)) (local.get $nz)))))
        (i32.store offset=1088 (i32.add (global.get $WRAPWW) (i32.shl (local.get $t) (i32.const 2)))
          (i32.mul (i32.mul (local.get $nx) (local.get $ny)) (local.get $w)))
        (i32.store offset=1632 (i32.add (global.get $WRAPWW) (i32.shl (local.get $t) (i32.const 2))) (local.get $flip))
        (local.set $t (i32.add (local.get $t) (i32.const 1)))
        (br $entry)))
    ;; 4. the counters
    (i32.store offset=28 (global.get $HEADWW) (i32.const 0))                  ;; cur
    (i64.store offset=96 (global.get $HEADWW) (i64.const 0))                  ;; sitebeats
    (f64.store offset=104 (global.get $HEADWW) (f64.const inf))               ;; gmin
    (i64.store offset=112 (global.get $HEADWW) (i64.const 0))                 ;; beats
    (i32.store offset=0 (global.get $HEADWW) (i32.const 1)))                  ;; regime
  (i32.store offset=120 (global.get $HEADWW) (local.get $code))               ;; refusal
  (local.get $code))

;; $ww_source(x, y, z, pl) -> i32: the source site of place pl for the destination (x, y, z), from the wrap
;; tables (stake section 4: the occupation at x - c arrives at x). Bit 31 of the result is set when the
;; source was mirrored across a wall (its j_z is negated); the low bits are the site index.
;;   x, y, z: the destination's coordinates, 0 to the size - 1.  pl: the address of a place record.
;; Result: the site index, with the mirror flag in bit 31.  Reads: the wrap tables, the record's c.
;; Must not break: the index is offx[x - cx + 3] + offy[y - cy + 3] + offz[z - cz + 3].
(func $ww_source (param $x i32) (param $y i32) (param $z i32) (param $pl i32) (result i32)
  (local $tz i32)
  (local.set $tz (i32.shl (i32.add (i32.sub (local.get $z) (i32.load offset=8 (local.get $pl))) (i32.const 3)) (i32.const 2)))
  (i32.or
    (i32.add
      (i32.add
        (i32.load offset=0 (i32.add (global.get $WRAPWW)
          (i32.shl (i32.add (i32.sub (local.get $x) (i32.load offset=0 (local.get $pl))) (i32.const 3)) (i32.const 2))))
        (i32.load offset=544 (i32.add (global.get $WRAPWW)
          (i32.shl (i32.add (i32.sub (local.get $y) (i32.load offset=4 (local.get $pl))) (i32.const 3)) (i32.const 2)))))
      (i32.load offset=1088 (i32.add (global.get $WRAPWW) (local.get $tz))))
    (i32.shl (i32.load offset=1632 (i32.add (global.get $WRAPWW) (local.get $tz))) (i32.const 31))))

;; $ww_site_flow(src, dst, s, x, y, z): one site's beat on IND, COH or the control, four numbers a site
;; (stake section 4: the read, the travel, the force; referee `water_walk::site_beat` without the carry).
;;   src, dst: the source and destination copies.  s: the site index.  x, y, z: its coordinates.
;; Reads: header np, flags, gforce, gmin; the places; src.  Writes: dst's site s; header gmin.
;; Must not break: the module header's operation list, places in table order, accumulators from +0.0.
(func $ww_site_flow (param $src i32) (param $dst i32) (param $s i32) (param $x i32) (param $y i32) (param $z i32)
  (local $np i32) (local $i i32) (local $pl i32) (local $so i32) (local $sa i32)
  (local $cx i32) (local $cy i32) (local $cz i32)
  (local $rho f64) (local $jx f64) (local $jy f64) (local $jz f64) (local $g f64) (local $f f64) (local $gmin f64)
  (local $ar f64) (local $ax f64) (local $ay f64) (local $az f64)
  (local.set $np (i32.load offset=16 (global.get $HEADWW)))     ;; np
  (local.set $gmin (f64.load offset=104 (global.get $HEADWW)))  ;; gmin
  ;; One pass a place, in the table's order; the accumulators start at +0.0 (locals start at zero).
  (local.set $pl (global.get $PLACESWW))
  (block $done
    (loop $place
      (br_if $done (i32.ge_u (local.get $i) (local.get $np)))
      (local.set $cx (i32.load offset=0 (local.get $pl)))
      (local.set $cy (i32.load offset=4 (local.get $pl)))
      (local.set $cz (i32.load offset=8 (local.get $pl)))
      ;; 1. the source site, 32 bytes a site; its j_z negated when mirrored across a wall
      (local.set $so (call $ww_source (local.get $x) (local.get $y) (local.get $z) (local.get $pl)))
      (local.set $sa (i32.add (local.get $src) (i32.shl (i32.and (local.get $so) (i32.const 0x7fffffff)) (i32.const 5))))
      (local.set $rho (f64.load offset=0 (local.get $sa)))
      (local.set $jx (f64.load offset=8 (local.get $sa)))
      (local.set $jy (f64.load offset=16 (local.get $sa)))
      (local.set $jz (f64.load offset=24 (local.get $sa)))
      (if (i32.lt_s (local.get $so) (i32.const 0))
        (then (local.set $jz (f64.neg (local.get $jz)))))
      ;; 2. THE READ. g = rho, then + K_i j_i for each nonzero c_i, in the order x, y, z; g is f_c / W_c.
      (local.set $g (local.get $rho))
      (if (local.get $cx)
        (then (local.set $g (f64.add (local.get $g) (f64.mul (f64.load offset=24 (local.get $pl)) (local.get $jx))))))
      (if (local.get $cy)
        (then (local.set $g (f64.add (local.get $g) (f64.mul (f64.load offset=32 (local.get $pl)) (local.get $jy))))))
      (if (local.get $cz)
        (then (local.set $g (f64.add (local.get $g) (f64.mul (f64.load offset=40 (local.get $pl)) (local.get $jz))))))
      (local.set $gmin (f64.min (local.get $gmin) (local.get $g)))
      ;; 3. the occupation f = W g
      (local.set $f (f64.mul (f64.load offset=16 (local.get $pl)) (local.get $g)))
      ;; 4. THE TRAVEL. The occupation of the source arrives here: rho + f, then j_i + c_i f for nonzero c_i.
      (local.set $ar (f64.add (local.get $ar) (local.get $f)))
      (if (local.get $cx)
        (then (local.set $ax (f64.add (local.get $ax) (f64.mul (f64.load offset=48 (local.get $pl)) (local.get $f))))))
      (if (local.get $cy)
        (then (local.set $ay (f64.add (local.get $ay) (f64.mul (f64.load offset=56 (local.get $pl)) (local.get $f))))))
      (if (local.get $cz)
        (then (local.set $az (f64.add (local.get $az) (f64.mul (f64.load offset=64 (local.get $pl)) (local.get $f))))))
      (local.set $pl (i32.add (local.get $pl) (i32.const 168)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $place)))
  ;; 5. the force (line E): j_z - rho g, after the travel
  (if (i32.and (i32.load offset=24 (global.get $HEADWW)) (i32.const 2))    ;; flags
    (then (local.set $az (f64.sub (local.get $az) (f64.mul (local.get $ar) (f64.load offset=32 (global.get $HEADWW)))))))  ;; gforce
  (local.set $sa (i32.add (local.get $dst) (i32.shl (local.get $s) (i32.const 5))))
  (f64.store offset=0 (local.get $sa) (local.get $ar))
  (f64.store offset=8 (local.get $sa) (local.get $ax))
  (f64.store offset=16 (local.get $sa) (local.get $ay))
  (f64.store offset=24 (local.get $sa) (local.get $az))
  (f64.store offset=104 (global.get $HEADWW) (local.get $gmin)))           ;; gmin

;; $ww_site_carry(src, dst, s, x, y, z): one site's beat on CARRY, ten numbers a site (stake section 4: the
;; read with the stress carry e W_c sum C_ab h_ab(c), C = G+ Pi_neq; Pi_neq after the travel; referee
;; `water_walk::site_beat` with the carry). No walls and no force on CARRY ($ww_setup refuses walls).
;;   src, dst, s, x, y, z: as $ww_site_flow.
;; Reads: header np, keep, S, gmin; the places; src.  Writes: dst's site s; header gmin.
;; Must not break: q = V_0 Pi_0 first, then + V_m Pi_m for m = 1 to 5; g + E q after the K terms; Q_m only
;; for pairs whose components are both nonzero; Pi_m = Q_m - rho S_m after every place.
(func $ww_site_carry (param $src i32) (param $dst i32) (param $s i32) (param $x i32) (param $y i32) (param $z i32)
  (local $np i32) (local $i i32) (local $pl i32) (local $sa i32)
  (local $cx i32) (local $cy i32) (local $cz i32)
  (local $rho f64) (local $jx f64) (local $jy f64) (local $jz f64) (local $g f64) (local $f f64) (local $q f64)
  (local $gmin f64) (local $e f64)
  (local $ar f64) (local $ax f64) (local $ay f64) (local $az f64)
  (local $qxx f64) (local $qxy f64) (local $qxz f64) (local $qyy f64) (local $qyz f64) (local $qzz f64)
  (local.set $np (i32.load offset=16 (global.get $HEADWW)))     ;; np
  (local.set $gmin (f64.load offset=104 (global.get $HEADWW)))  ;; gmin
  (local.set $e (f64.load offset=40 (global.get $HEADWW)))      ;; keep
  (local.set $pl (global.get $PLACESWW))
  (block $done
    (loop $place
      (br_if $done (i32.ge_u (local.get $i) (local.get $np)))
      (local.set $cx (i32.load offset=0 (local.get $pl)))
      (local.set $cy (i32.load offset=4 (local.get $pl)))
      (local.set $cz (i32.load offset=8 (local.get $pl)))
      ;; 1. the source site, 80 bytes a site (no walls on CARRY, so never mirrored)
      (local.set $sa (i32.add (local.get $src)
        (i32.mul (call $ww_source (local.get $x) (local.get $y) (local.get $z) (local.get $pl)) (i32.const 80))))
      (local.set $rho (f64.load offset=0 (local.get $sa)))
      (local.set $jx (f64.load offset=8 (local.get $sa)))
      (local.set $jy (f64.load offset=16 (local.get $sa)))
      (local.set $jz (f64.load offset=24 (local.get $sa)))
      ;; 2. THE READ, the equilibrium as on the other arms
      (local.set $g (local.get $rho))
      (if (local.get $cx)
        (then (local.set $g (f64.add (local.get $g) (f64.mul (f64.load offset=24 (local.get $pl)) (local.get $jx))))))
      (if (local.get $cy)
        (then (local.set $g (f64.add (local.get $g) (f64.mul (f64.load offset=32 (local.get $pl)) (local.get $jy))))))
      (if (local.get $cz)
        (then (local.set $g (f64.add (local.get $g) (f64.mul (f64.load offset=40 (local.get $pl)) (local.get $jz))))))
      ;; 3. the stress carry: q = sum over the pairs of V_m Pi_m, from the first product, then g + E q
      (local.set $q (f64.mul (f64.load offset=72 (local.get $pl)) (f64.load offset=32 (local.get $sa))))
      (local.set $q (f64.add (local.get $q) (f64.mul (f64.load offset=80 (local.get $pl)) (f64.load offset=40 (local.get $sa)))))
      (local.set $q (f64.add (local.get $q) (f64.mul (f64.load offset=88 (local.get $pl)) (f64.load offset=48 (local.get $sa)))))
      (local.set $q (f64.add (local.get $q) (f64.mul (f64.load offset=96 (local.get $pl)) (f64.load offset=56 (local.get $sa)))))
      (local.set $q (f64.add (local.get $q) (f64.mul (f64.load offset=104 (local.get $pl)) (f64.load offset=64 (local.get $sa)))))
      (local.set $q (f64.add (local.get $q) (f64.mul (f64.load offset=112 (local.get $pl)) (f64.load offset=72 (local.get $sa)))))
      (local.set $g (f64.add (local.get $g) (f64.mul (local.get $e) (local.get $q))))
      (local.set $gmin (f64.min (local.get $gmin) (local.get $g)))
      ;; 4. the occupation f = W g
      (local.set $f (f64.mul (f64.load offset=16 (local.get $pl)) (local.get $g)))
      ;; 5. THE TRAVEL: rho, j, and the second moments Q_ab + (c_a c_b) f where c_a and c_b are nonzero
      (local.set $ar (f64.add (local.get $ar) (local.get $f)))
      (if (local.get $cx)
        (then (local.set $ax (f64.add (local.get $ax) (f64.mul (f64.load offset=48 (local.get $pl)) (local.get $f))))))
      (if (local.get $cy)
        (then (local.set $ay (f64.add (local.get $ay) (f64.mul (f64.load offset=56 (local.get $pl)) (local.get $f))))))
      (if (local.get $cz)
        (then (local.set $az (f64.add (local.get $az) (f64.mul (f64.load offset=64 (local.get $pl)) (local.get $f))))))
      (if (local.get $cx)
        (then (local.set $qxx (f64.add (local.get $qxx) (f64.mul (f64.load offset=120 (local.get $pl)) (local.get $f))))))
      (if (i32.and (i32.ne (local.get $cx) (i32.const 0)) (i32.ne (local.get $cy) (i32.const 0)))
        (then (local.set $qxy (f64.add (local.get $qxy) (f64.mul (f64.load offset=128 (local.get $pl)) (local.get $f))))))
      (if (i32.and (i32.ne (local.get $cx) (i32.const 0)) (i32.ne (local.get $cz) (i32.const 0)))
        (then (local.set $qxz (f64.add (local.get $qxz) (f64.mul (f64.load offset=136 (local.get $pl)) (local.get $f))))))
      (if (local.get $cy)
        (then (local.set $qyy (f64.add (local.get $qyy) (f64.mul (f64.load offset=144 (local.get $pl)) (local.get $f))))))
      (if (i32.and (i32.ne (local.get $cy) (i32.const 0)) (i32.ne (local.get $cz) (i32.const 0)))
        (then (local.set $qyz (f64.add (local.get $qyz) (f64.mul (f64.load offset=152 (local.get $pl)) (local.get $f))))))
      (if (local.get $cz)
        (then (local.set $qzz (f64.add (local.get $qzz) (f64.mul (f64.load offset=160 (local.get $pl)) (local.get $f))))))
      (local.set $pl (i32.add (local.get $pl) (i32.const 168)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $place)))
  ;; 6. Pi_neq = Q - rho S, pair by pair
  (local.set $sa (i32.add (local.get $dst) (i32.mul (local.get $s) (i32.const 80))))
  (f64.store offset=0 (local.get $sa) (local.get $ar))
  (f64.store offset=8 (local.get $sa) (local.get $ax))
  (f64.store offset=16 (local.get $sa) (local.get $ay))
  (f64.store offset=24 (local.get $sa) (local.get $az))
  (f64.store offset=32 (local.get $sa) (f64.sub (local.get $qxx) (f64.mul (local.get $ar) (f64.load offset=48 (global.get $HEADWW)))))  ;; S_xx
  (f64.store offset=40 (local.get $sa) (f64.sub (local.get $qxy) (f64.mul (local.get $ar) (f64.load offset=56 (global.get $HEADWW)))))  ;; S_xy
  (f64.store offset=48 (local.get $sa) (f64.sub (local.get $qxz) (f64.mul (local.get $ar) (f64.load offset=64 (global.get $HEADWW)))))  ;; S_xz
  (f64.store offset=56 (local.get $sa) (f64.sub (local.get $qyy) (f64.mul (local.get $ar) (f64.load offset=72 (global.get $HEADWW)))))  ;; S_yy
  (f64.store offset=64 (local.get $sa) (f64.sub (local.get $qyz) (f64.mul (local.get $ar) (f64.load offset=80 (global.get $HEADWW)))))  ;; S_yz
  (f64.store offset=72 (local.get $sa) (f64.sub (local.get $qzz) (f64.mul (local.get $ar) (f64.load offset=88 (global.get $HEADWW)))))  ;; S_zz
  (f64.store offset=104 (global.get $HEADWW) (local.get $gmin)))           ;; gmin

;; $ww_beat(): one beat of the whole box, from the current copy to the other (stake section 4: the read at
;; every site, then the travel; referee `water_walk::beat`).
;; Reads: header sizes, flags, cur.  Writes: the other copy; header cur, sitebeats, beats.
;; Must not break: each site reads only the source copy; sites in increasing index order, or in decreasing
;; order under flag 4, which must give the same bytes.
(func $ww_beat (export "ww_beat")
  (local $nx i32) (local $nxy i32) (local $n i32) (local $k i32) (local $s i32)
  (local $src i32) (local $dst i32) (local $flags i32)
  (local.set $nx (i32.load offset=4 (global.get $HEADWW)))                                   ;; nx
  (local.set $nxy (i32.mul (local.get $nx) (i32.load offset=8 (global.get $HEADWW))))        ;; nx ny
  (local.set $n (i32.mul (local.get $nxy) (i32.load offset=12 (global.get $HEADWW))))        ;; nx ny nz
  (local.set $flags (i32.load offset=24 (global.get $HEADWW)))                               ;; flags
  (if (i32.load offset=28 (global.get $HEADWW))                                              ;; cur
    (then (local.set $src (global.get $BUFBWW)) (local.set $dst (global.get $BUFAWW)))
    (else (local.set $src (global.get $BUFAWW)) (local.set $dst (global.get $BUFBWW))))
  ;; One pass a site: s = k, or n - 1 - k in reverse order.
  (block $done
    (loop $site
      (br_if $done (i32.ge_u (local.get $k) (local.get $n)))
      (local.set $s (if (result i32) (i32.and (local.get $flags) (i32.const 4))
        (then (i32.sub (i32.sub (local.get $n) (i32.const 1)) (local.get $k)))
        (else (local.get $k))))
      (if (i32.and (local.get $flags) (i32.const 8))
        (then (call $ww_site_carry (local.get $src) (local.get $dst) (local.get $s)
                (i32.rem_u (local.get $s) (local.get $nx))
                (i32.div_u (i32.rem_u (local.get $s) (local.get $nxy)) (local.get $nx))
                (i32.div_u (local.get $s) (local.get $nxy))))
        (else (call $ww_site_flow (local.get $src) (local.get $dst) (local.get $s)
                (i32.rem_u (local.get $s) (local.get $nx))
                (i32.div_u (i32.rem_u (local.get $s) (local.get $nxy)) (local.get $nx))
                (i32.div_u (local.get $s) (local.get $nxy)))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $site)))
  (i32.store offset=28 (global.get $HEADWW) (i32.xor (i32.load offset=28 (global.get $HEADWW)) (i32.const 1)))  ;; cur
  (i64.store offset=96 (global.get $HEADWW)                                                                     ;; sitebeats
    (i64.add (i64.load offset=96 (global.get $HEADWW)) (i64.extend_i32_u (local.get $n))))
  (i64.store offset=112 (global.get $HEADWW) (i64.add (i64.load offset=112 (global.get $HEADWW)) (i64.const 1))))  ;; beats

;; $ww_run(n): n beats ($ww_beat repeated).
;;   n: beats, 0 or more.
;; Reads and writes: as $ww_beat.  Must not break: nothing beyond $ww_beat's contract.
(func $ww_run (export "ww_run") (param $n i32)
  (block $done
    (loop $again
      (br_if $done (i32.le_s (local.get $n) (i32.const 0)))
      (call $ww_beat)
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br $again))))
