;; =====================================================================================================
;; 9h_beat5.wat -- tier S6a, the beat of the cube's flow, whose slip takes the motion of what it moves with it.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Water in a box of small cells moves at the pace of its sound, and most of what it does is slower. This fragment
;;   walks the sound alone for up to eight ticks, two cells at a time, and lets the rest move once for all of them:
;;   the water that crosses, the read of every cell, the push, the heat. After each beat it looks at how far the
;;   cells turned from their last step and picks how many ticks the next beat takes. A beat ends before the surface
;;   fills a cell or leaves one, and the ticks at that crossing are walked one by one. A box whose slices are all the
;;   same to the last bit is folded to one slice, and each beat then does the work of one.
;;   Where steam rises or heavy water sinks from a cell to the next one, it takes its share of the cell's level motion
;;   along. S5h's beat leaves that motion behind, and a film of water that drains runs away with it.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/CELLS.md (brief 24): the flow of S5f does every pass at the tick of the sound, 229 to 286 ns
;;   a cell at 27 a side. The cube on the page asks for a second of the water in less than a second of the
;;   host. The gates H1 to H7 read S5h's text of this fragment, and the hosts cells5h.mjs and step_time5h.mjs run on
;;   it. engine/kernel/briefs/TOW.md (brief 46): this text is S5h's with the tow, which stands in $b_quot, $b_tow and
;;   $b_slip alone.
;;
;; LADDER AND STRAIGHT LINE. none: the cube's flow (9f_flow5.wat) with a clock of its own.
;;
;; LEAN.
;;   Looks.lean, `on_a_curve`: a look on a curve grows as the square of the step. $b_pick takes the next step by it.
;;
;; SPEC.    briefs/CELLS.md, B1 to B8, and briefs/TOW.md, T1. The order of every rounding stands at the head of the
;;          referee.
;; REFEREE. holon-kernel-ref/src/water5/beat5.rs, `Cells::f_beats`, `f_fold`, `f_open`, `f_acuity`, `f_next`,
;;          `f_cell`, `f_at`, with the tow on. Bit for bit.
;;
;; MEMORY IT OWNS. 61 pages past the page of the book. Their address is the one global below, and build_s5h.sh writes
;;   it: 0x56C0000 on S5y's 1,387 pages. c a composite of the box as it stands (9f_flow5.wat), 8 bytes an entry:
;;     0x00000 C2 f64, the sound's speed squared as the read used it, m2/s2; 0 where the composite is not full
;;     0x28000 SL f64, the slow pressure's rate, Pa/s.  0x50000 MISS f64, what the last walk did not foresee, Pa
;;     0x78000 T0, 0xA0000 T1 f64, the temperatures at the last two beats' ends, K
;;     0xC8000 D0, 0xF0000 D1 i64, the masses there, 2^-40 kg/m3 a unit
;;     0x118000 the walk's records, which a beat lays and leaves. Row j of layer k has 3,808 bytes at
;;       3,808 (27 k + j) past it:
;;       17 arrays of 28 f64, each 224 bytes after the one before:
;;         MR the mass; AU, U, RX the x faces' sum, speed and push of a pascal; AV, V, RY and AW, W, RZ the y and
;;         the z faces'; P the pressure; SP the pressure with the squeeze, summed; C2; CS = 0.3 sqrt(C2);
;;         X the slow pressure's push of a tick where C2 is over 0, the medium's pressure less P elsewhere;
;;         MU, MD the mass that goes up from it and down from it
;;       a row's arrays stand together, so the arrays of one pass share no line of the cache's sets. Entry 28 of MR,
;;       AU, U is the 0 at the start of the next. The record after the last, at 0x3BDBE0, is of zeros: the row and the
;;       layer past the box. $b_slip lists its pairs here, 136 bytes each: a layer of 27 by 27 takes 99,144 of the
;;       102,816 bytes that its records have, so the list ends below the records of the layers over the water. An
;;       opening lays a slice aside here.
;;     0x3C0000 the head, i32: 0 mnext, 4 seen, 8 who, 12 fold, 16 ask, 20 fnx, 24 fny, 28 free, 96 single; i64:
;;       32 beats, 40 sticks; f64: 48 Dp, 56 look, 64 cour, 72 aT, 80 aR, 88 aP; held: 512 + 16 a account a,
;;       1040 + 16 i base i, 1120 + 8 i count i, whose first stays 0
;;     0x3C1000, 0x3C2900, 0x3C4200, 0x3C5B00 FY, QY, FZ, QZ: speed times mass through the lower y and z faces, and
;;       the pressures under them, a row of 224 bytes for each j; FY's and QY's row j is written by row j - 1
;;     0x3C8000 the slice's accounts and bases while $b_book reads
;;   Written and not owned: the flow's stores, faces, pressures, accounts, counts and sides ($FW5, $aM and on).
;;
;; CALLS.     $f_rest, $f_vel, $f_carry, $f_read, $f_kick, $f_cond, $f_gpass, $f_dt, $f_n, $f_addn, $f_a128,
;;            $f_sums, $f_ledger, $f_law_ok, $f_refuse and the globals $fLo, $fHi, $fQ, $fCap (9f_flow5.wat); $m_zero,
;;            $m_copy (99_water5.wat).
;; CALLED BY. 9f_flow5.wat: $b_clear, $b_ended, $b_ask, $b_break, $b_acc, $b_count, $b_book, and the global $BW5.
;; EXPORTS.   f_fold, f_open, f_beats, f_acuity, f_next, f_cell, f_at.
;; CERTIFIED. pins6a.json, gate6a.mjs, plants6a.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Each lane makes the operations of one composite, in the referee's order, and no lane's value enters another's
;;   sum. The amounts that reach a store are whole numbers, so the order in which they are laid is free, but for the
;;   steam that enters a full composite ($b_give). The tow's quotients are formed before any amount is laid. A face's
;;   amount leaves one side and enters the other, the same
;;   integer, which holds the five ledgers at 0. The scratch of the flow is 0 after a side changes.
;;
;; CONSTANTS. 0.3 K, 0.001, 0.03, the acuity before a call hands one; 0.3 and 2.0, the squeeze's two shares; 2^-20
;;   kg/m3, the least mass of a face; 8 ticks at most; 0.4 of a composite a tick at most; 6 single ticks at a
;;   crossing; 0.02, the share under which a composite leaves the one under it open, as in the read; a half of the way
;;   to an opening; $f_exch's own, in $b_slip:
;;   1.3, 0.5, 0.25, 1.02, 0.35; 2^40, 2^-40, 2^18 the units; 0x1.8p52 and its bits, the nearest integer by one sum.
;; =====================================================================================================

;; the beat's pages: 61 of them past the page of the book, the one number that a next law changes. build_s5h.sh
;; writes it
(global $BW5 i32 (i32.const 0x56C0000))

;; ---------------------------------------------------------------------------------------------
;; the pages and the small helpers

;; $b_clear(): lay the beat's pages for a new box (B2): every byte 0 but the acuity, which stands through f_begin and
;; is 0.3 K, 0.001 of the density and 0.03 of the pressure's span where none stands. mnext <- 1, ask <- 1, fnx and
;; fny <- the box's sides. Reads the flow's nx and ny. Writes the 61 pages.
(func $b_clear
  (local $h i32) (local $aT f64) (local $aR f64) (local $aP f64)
  (local.set $h (global.get $BW5))
  (local.set $aT (f64.load offset=0x3C0048 (local.get $h)))
  (local.set $aR (f64.load offset=0x3C0050 (local.get $h)))
  (local.set $aP (f64.load offset=0x3C0058 (local.get $h)))
  (if (f64.eq (local.get $aT) (f64.const 0))
    (then
      (local.set $aT (f64.const 0x1.3333333333333p-2))
      (local.set $aR (f64.const 0x1.0624dd2f1a9fcp-10))
      (local.set $aP (f64.const 0x1.eb851eb851eb8p-6))))
  (call $m_zero (local.get $h) (i32.const 0x3D0000))
  (f64.store offset=0x3C0048 (local.get $h) (local.get $aT))
  (f64.store offset=0x3C0050 (local.get $h) (local.get $aR))
  (f64.store offset=0x3C0058 (local.get $h) (local.get $aP))
  (i32.store offset=0x3C0000 (local.get $h) (i32.const 1))
  (i32.store offset=0x3C0014 (local.get $h) (i32.load offset=12 (global.get $FW5)))
  (i32.store offset=0x3C0018 (local.get $h) (i32.load offset=16 (global.get $FW5)))
  (call $b_ask))

;; $b_ask(): a fold is to be tried at the next f_beats: ask <- 1.
(func $b_ask
  (i32.store offset=0x3C0010 (global.get $BW5) (i32.const 1)))

;; $b_unseen(): no beat is behind: seen, free and single <- 0.
(func $b_unseen
  (i32.store offset=0x3C0004 (global.get $BW5) (i32.const 0))
  (i32.store offset=0x3C001C (global.get $BW5) (i32.const 0))
  (i32.store offset=0x3C0060 (global.get $BW5) (i32.const 0)))

;; $b_ended(): the looks begin again and no slow pressure is foreseen: $b_unseen, SL <- 0 (B2). A tick outside a beat
;; and a new pool call it.
(func $b_ended
  (call $b_unseen)
  (call $m_zero (i32.add (global.get $BW5) (i32.const 0x28000))
    (i32.shl (i32.load offset=24 (global.get $FW5)) (i32.const 3))))

;; ---------------------------------------------------------------------------------------------
;; the walk of the sound (B3)

;; $b_top() -> i32: K, the layers the walk takes: up to one over the highest that holds water, and nz at most.
;; Reads ST.
(func $b_top (result i32)
  (local $p i32) (local $nz i32) (local $k i32)
  (local.set $nz (i32.load offset=20 (global.get $FW5)))
  (local.set $p (i32.load offset=24 (global.get $FW5)))
  (block $found
    (loop $l
      (br_if $found (i32.eqz (local.get $p)))
      (local.set $p (i32.sub (local.get $p) (i32.const 1)))
      (br_if $l (i32.eqz (i32.load8_u (i32.add (global.get $aST) (local.get $p))))))
    (local.set $k (i32.add (i32.div_u (local.get $p) (i32.load offset=28 (global.get $FW5))) (i32.const 1))))
  (local.set $k (i32.add (local.get $k) (i32.const 1)))
  (select (local.get $k) (local.get $nz) (i32.lt_u (local.get $k) (local.get $nz))))

;; $b_lay(K, h, fm, tx, ty, tz): lay the records of the layers under K (B3, set up; referee step 1). Every composite's
;; MR, P, MU, MD, X and C2 one at a time, by its state; the kept C2 becomes 0 unless the composite is full and it is
;; over 0. Then a pair at a time: CS; X, where C2 is over 0 the slow pressure's push of a tick; the speeds from the
;; flow's faces; the sums 0; and the push of a pascal through each lower face, the tick over the edge and the face's
;; mass. A wall's face and the lane past an odd side hold 0 in every array.
;;   h: the last beat's length, s. fm: the beat's ticks. tx, ty, tz: a tick over the composite's edges, s/m.
(func $b_lay (param $K i32) (param $h f64) (param $fm f64) (param $tx f64) (param $ty f64) (param $tz f64)
  (local $nx i32) (local $ny i32) (local $nx8 i32) (local $w16 i32) (local $k i32) (local $j i32)
  (local $c i32) (local $c8 i32) (local $fx i32) (local $fy i32) (local $r i32) (local $b i32) (local $e i32)
  (local $s i32)
  (local $pamb f64) (local $m f64) (local $c2 f64)
  (local $vh v128) (local $vf v128) (local $vx v128) (local $vy v128) (local $vz v128) (local $on v128)
  (local $jy v128) (local $kz v128) (local $mr v128) (local $mu v128) (local $x v128) (local $t v128)
  (local.set $nx (i32.load offset=12 (global.get $FW5)))
  (local.set $ny (i32.load offset=16 (global.get $FW5)))
  (local.set $pamb (f64.load offset=72 (global.get $FW5)))
  (local.set $nx8 (i32.shl (local.get $nx) (i32.const 3)))
  (local.set $w16 (i32.and (i32.add (local.get $nx8) (i32.const 8)) (i32.const -16)))
  (local.set $vh (f64x2.splat (local.get $h)))
  (local.set $vf (f64x2.splat (local.get $fm)))
  (local.set $vx (f64x2.splat (local.get $tx)))
  (local.set $vy (f64x2.splat (local.get $ty)))
  (local.set $vz (f64x2.splat (local.get $tz)))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $K)))
    (local.set $kz (i64x2.splat (i64.sub (i64.const 0) (i64.extend_i32_u (i32.ne (local.get $k) (i32.const 0))))))
    (local.set $j (i32.const 0))
    (local.set $r (i32.add (global.get $BW5) (i32.mul (local.get $k) (i32.const 0x191A0))))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $jy (i64x2.splat (i64.sub (i64.const 0) (i64.extend_i32_u (i32.ne (local.get $j) (i32.const 0))))))
      ;; the row's composites, one at a time
      (local.set $b (local.get $r))
      (local.set $e (i32.add (local.get $r) (local.get $nx8)))
      (local.set $s (local.get $c8))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $b) (local.get $e)))
        (local.set $m
          (f64.mul (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $s)))) (f64.const 0x1p-40)))
        (f64.store offset=0x118000 (local.get $b) (local.get $m))
        (local.set $c2 (f64.const 0))
        (if (i32.eq (i32.load8_u (i32.add (global.get $aST) (local.get $c))) (i32.const 2))
          (then
            (f64.store offset=0x1188C0 (local.get $b) (f64.load (i32.add (global.get $aPT) (local.get $s))))
            (f64.store offset=0x118D20 (local.get $b) (local.get $m))
            (f64.store offset=0x118E00 (local.get $b) (local.get $m))
            (f64.store offset=0x118C40 (local.get $b) (f64.const 0))
            (if (f64.gt (f64.load (i32.add (global.get $BW5) (local.get $s))) (f64.const 0))
              (then
                (local.set $c2 (f64.load (i32.add (global.get $BW5) (local.get $s))))
                (f64.store offset=0x118C40 (local.get $b)
                  (f64.load offset=0x28000 (i32.add (global.get $BW5) (local.get $s)))))))  ;; SL
          (else
            (f64.store offset=0x1188C0 (local.get $b) (f64.load (i32.add (global.get $aPL) (local.get $s))))
            (f64.store offset=0x118C40 (local.get $b)
              (f64.sub (local.get $pamb) (f64.load (i32.add (global.get $aPL) (local.get $s)))))
            (f64.store offset=0x118D20 (local.get $b) (f64.const 0))
            (f64.store offset=0x118E00 (local.get $b)
              (if (result f64) (i32.load8_u (i32.add (global.get $aST) (local.get $c)))
                (then (f64.div (f64.const 1) (f64.load (i32.add (global.get $aVS) (local.get $s)))))
                (else (f64.const 0))))))
        (f64.store offset=0x118A80 (local.get $b) (local.get $c2))
        (f64.store (i32.add (global.get $BW5) (local.get $s)) (local.get $c2))
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (local.set $s (i32.add (local.get $s) (i32.const 8)))
        (local.set $b (i32.add (local.get $b) (i32.const 8)))
        (br $il)))
      ;; the lane past the row's end holds nothing
      (f64.store offset=0x118000 (local.get $e) (f64.const 0))
      (f64.store offset=0x1188C0 (local.get $e) (f64.const 0))
      (f64.store offset=0x118D20 (local.get $e) (f64.const 0))
      (f64.store offset=0x118E00 (local.get $e) (f64.const 0))
      (f64.store offset=0x118C40 (local.get $e) (f64.const 0))
      (f64.store offset=0x118A80 (local.get $e) (f64.const 0))
      ;; the row's pairs
      (local.set $b (local.get $r))
      (local.set $e (i32.add (local.get $r) (local.get $w16)))
      (local.set $s (i32.const 0))
      (loop $pl
        (v128.store offset=0x1181C0 (local.get $b)
          (v128.load (i32.add (i32.add (global.get $aUX) (local.get $fx)) (local.get $s))))
        (v128.store offset=0x118460 (local.get $b)
          (v128.load (i32.add (i32.add (global.get $aUY) (local.get $fy)) (local.get $s))))
        (v128.store offset=0x118700 (local.get $b)
          (v128.load (i32.add (i32.add (global.get $aUZ) (local.get $c8)) (local.get $s))))
        (v128.store offset=0x1180E0 (local.get $b) (v128.const i64x2 0 0))
        (v128.store offset=0x118380 (local.get $b) (v128.const i64x2 0 0))
        (v128.store offset=0x118620 (local.get $b) (v128.const i64x2 0 0))
        (v128.store offset=0x1189A0 (local.get $b) (v128.const i64x2 0 0))
        ;; CS = 0.3 sqrt(C2);  X = (SL h)/fm where C2 is over 0
        (local.set $t (v128.load offset=0x118A80 (local.get $b)))
        (v128.store offset=0x118B60 (local.get $b)
          (f64x2.mul (v128.const f64x2 0x1.3333333333333p-2 0x1.3333333333333p-2) (f64x2.sqrt (local.get $t))))
        (local.set $x (v128.load offset=0x118C40 (local.get $b)))
        (v128.store offset=0x118C40 (local.get $b)
          (v128.bitselect (f64x2.div (f64x2.mul (local.get $x) (local.get $vh)) (local.get $vf)) (local.get $x)
            (f64x2.gt (local.get $t) (v128.const f64x2 0 0))))
        ;; the faces' masses: 0.5 (MR[b] + MR[a]) level, 0.5 MU[b] + (MR[a] - 0.5 MU[a]) upright, which are B4's to
        ;; the bit; the push through a face over MMIN, 2^-20 kg/m3, is the tick over the edge and its mass
        (local.set $mr (v128.load offset=0x118000 (local.get $b)))
        (local.set $t
          (f64x2.mul (v128.const f64x2 0.5 0.5)
            (f64x2.add (v128.load offset=0x117FF8 (local.get $b)) (local.get $mr))))
        (v128.store offset=0x1182A0 (local.get $b)
          (v128.and (f64x2.div (local.get $vx) (local.get $t))
            (f64x2.gt (local.get $t) (v128.const f64x2 0x1p-20 0x1p-20))))
        (local.set $t
          (f64x2.mul (v128.const f64x2 0.5 0.5)
            (f64x2.add (v128.load offset=0x117120 (local.get $b)) (local.get $mr))))
        (v128.store offset=0x118540 (local.get $b)
          (v128.and (v128.and (f64x2.div (local.get $vy) (local.get $t)) (local.get $jy))
            (f64x2.gt (local.get $t) (v128.const f64x2 0x1p-20 0x1p-20))))
        (local.set $mu (f64x2.mul (v128.const f64x2 0.5 0.5) (v128.load offset=0x118D20 (local.get $b))))
        (local.set $t
          (f64x2.add (f64x2.mul (v128.const f64x2 0.5 0.5) (v128.load offset=0xFFB80 (local.get $b)))
            (f64x2.sub (local.get $mr) (local.get $mu))))
        (v128.store offset=0x1187E0 (local.get $b)
          (v128.and (v128.and (f64x2.div (local.get $vz) (local.get $t)) (local.get $kz))
            (f64x2.gt (local.get $t) (v128.const f64x2 0x1p-20 0x1p-20))))
        (local.set $s (i32.add (local.get $s) (i32.const 16)))
        (local.set $b (i32.add (local.get $b) (i32.const 16)))
        (br_if $pl (i32.lt_u (local.get $b) (local.get $e))))
      ;; the walls' faces, and the lanes past the row's end: index nx, and nx + 1 along x
      (local.set $e (i32.add (local.get $r) (local.get $nx8)))
      (f64.store offset=0x1182A0 (local.get $r) (f64.const 0))
      (f64.store offset=0x1181C0 (local.get $e) (f64.const 0))
      (f64.store offset=0x1181C8 (local.get $e) (f64.const 0))
      (f64.store offset=0x1180E0 (local.get $e) (f64.const 0))
      (f64.store offset=0x1180E8 (local.get $e) (f64.const 0))
      (f64.store offset=0x118460 (local.get $e) (f64.const 0))
      (f64.store offset=0x118700 (local.get $e) (f64.const 0))
      (f64.store offset=0x1182A0 (local.get $e) (f64.const 0))
      (f64.store offset=0x118540 (local.get $e) (f64.const 0))
      (f64.store offset=0x1187E0 (local.get $e) (f64.const 0))
      (local.set $c8 (i32.add (local.get $c8) (local.get $nx8)))
      (local.set $fx (i32.add (i32.add (local.get $fx) (local.get $nx8)) (i32.const 8)))
      (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
      (local.set $r (i32.add (local.get $r) (i32.const 3808)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl))))

;; $b_walk(m, K, tx, ty, tz, rxy, rxz, hx, hy, hz): THE SOUND, m ticks of it (B3; referee step 2). The records in
;; the order of the rows, a pair of composites a turn, each lane making the operations of one composite alone. In a
;; turn, on the speeds before this tick's push:
;;   the three upper faces' speed times the mass of the side it comes from. The lower faces' were formed by the
;;   composites under them, on the same speeds: x a pair ago, y a row ago (FY), z a layer ago (FZ);
;;   in = (tx ix + ty iy) + tz iz;  P <- P + (C2 in + src);  d = ((u0 - u1) + (v0 - v1) rxy) + (w0 - w1) rxz;
;;   q = P + (MR d)(2 d + CS) where C2 > 0 and d > 0, else P;  SP <- SP + q;
;;   then the pair's three lower faces, whose lower composites have this tick's q already (QY, QZ): the sum takes the
;;   speed, and where RX > 0 the speed takes RX (q[b] - q[a]) + hx; y with hy; z with the pressures q + PD, and - hz.
;; X is src where C2 is over 0 and PD elsewhere. Where d is not over 0 it is taken as 0, and q is P. The row and the
;; layer past the box are the record of zeros. Reads and writes the records and the four layer buffers.
;; Must not break: no speed of an upper face is stored before the pressure of the composite under it is formed.
(func $b_walk (param $m i32) (param $K i32) (param $tx f64) (param $ty f64) (param $tz f64)
  (param $rxy f64) (param $rxz f64) (param $hx f64) (param $hy f64) (param $hz f64)
  (local $ny i32) (local $w16 i32) (local $k i32) (local $j i32)
  (local $b i32) (local $bp i32) (local $bu i32) (local $l i32) (local $e i32) (local $r i32)
  (local $vtx v128) (local $vty v128) (local $vtz v128) (local $vrxy v128) (local $vrxz v128)
  (local $vhx v128) (local $vhy v128) (local $vhz v128)
  (local $u0 v128) (local $u1 v128) (local $v0 v128) (local $v1 v128) (local $w0 v128) (local $w1 v128)
  (local $mr v128) (local $fp v128) (local $fu v128) (local $fv v128) (local $fw v128) (local $in v128)
  (local $g v128) (local $x v128) (local $p v128) (local $d v128) (local $q v128) (local $qp v128) (local $z v128)
  (local $s v128)
  (local.set $ny (i32.load offset=16 (global.get $FW5)))
  (local.set $w16
    (i32.and (i32.add (i32.shl (i32.load offset=12 (global.get $FW5)) (i32.const 3)) (i32.const 8)) (i32.const -16)))
  (local.set $vtx (f64x2.splat (local.get $tx)))
  (local.set $vty (f64x2.splat (local.get $ty)))
  (local.set $vtz (f64x2.splat (local.get $tz)))
  (local.set $vrxy (f64x2.splat (local.get $rxy)))
  (local.set $vrxz (f64x2.splat (local.get $rxz)))
  (local.set $vhx (f64x2.splat (local.get $hx)))
  (local.set $vhy (f64x2.splat (local.get $hy)))
  (local.set $vhz (f64x2.splat (local.get $hz)))
  ;; no speed crosses the floor or the wall y-
  (call $m_zero (i32.add (global.get $BW5) (i32.const 0x3C1000)) (i32.const 224))
  (call $m_zero (i32.add (global.get $BW5) (i32.const 0x3C4200)) (i32.const 6048))
  (block $md (loop $ml
    (br_if $md (i32.eqz (local.get $m)))
    (local.set $k (i32.const 0))
    (block $kd (loop $kl
      (br_if $kd (i32.ge_u (local.get $k) (local.get $K)))
      (local.set $j (i32.const 0))
      (block $jd (loop $jl
        (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
        (local.set $b
          (i32.add (global.get $BW5)
            (i32.add (i32.mul (local.get $k) (i32.const 0x191A0)) (i32.mul (local.get $j) (i32.const 3808)))))
        (local.set $l (i32.add (global.get $BW5) (i32.mul (local.get $j) (i32.const 224))))
        ;; the row past this one, and the row of the layer over it, or the record of zeros
        (local.set $r (i32.add (global.get $BW5) (i32.const 0x2A5BE0)))
        (local.set $bp
          (select (i32.add (local.get $b) (i32.const 3808)) (local.get $r)
            (i32.lt_u (i32.add (local.get $j) (i32.const 1)) (local.get $ny))))
        (local.set $bu
          (select (i32.add (local.get $b) (i32.const 0x191A0)) (local.get $r)
            (i32.lt_u (i32.add (local.get $k) (i32.const 1)) (local.get $K))))
        (local.set $e (i32.add (local.get $b) (local.get $w16)))
        (local.set $fp (v128.const i64x2 0 0))
        (local.set $qp (v128.const i64x2 0 0))
        (loop $il
          (local.set $mr (v128.load offset=0x118000 (local.get $b)))
          (local.set $u1 (v128.load offset=0x1181C8 (local.get $b)))
          (local.set $v1 (v128.load offset=0x118460 (local.get $bp)))
          (local.set $w1 (v128.load offset=0x118700 (local.get $bu)))
          (local.set $fu
            (f64x2.mul (local.get $u1)
              (v128.bitselect (local.get $mr) (v128.load offset=0x118008 (local.get $b))
                (f64x2.gt (local.get $u1) (v128.const f64x2 0 0)))))
          (local.set $fv
            (f64x2.mul (local.get $v1)
              (v128.bitselect (local.get $mr) (v128.load offset=0x118000 (local.get $bp))
                (f64x2.gt (local.get $v1) (v128.const f64x2 0 0)))))
          (local.set $fw
            (f64x2.mul (local.get $w1)
              (v128.bitselect (v128.load offset=0x118D20 (local.get $b)) (v128.load offset=0x118E00 (local.get $bu))
                (f64x2.gt (local.get $w1) (v128.const f64x2 0 0)))))
          (local.set $in
            (f64x2.add
              (f64x2.add
                (f64x2.mul (local.get $vtx)
                  (f64x2.sub
                    (i8x16.shuffle 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 (local.get $fp) (local.get $fu))
                    (local.get $fu)))
                (f64x2.mul (local.get $vty)
                  (f64x2.sub (v128.load offset=0x3C1000 (local.get $l)) (local.get $fv))))
              (f64x2.mul (local.get $vtz)
                (f64x2.sub (v128.load offset=0x3C4200 (local.get $l)) (local.get $fw)))))
          (local.set $fp (local.get $fu))
          (v128.store offset=0x3C10E0 (local.get $l) (local.get $fv))
          (v128.store offset=0x3C4200 (local.get $l) (local.get $fw))
          ;; the pressure
          (local.set $p (v128.load offset=0x118A80 (local.get $b)))
          (local.set $g (f64x2.gt (local.get $p) (v128.const f64x2 0 0)))
          (local.set $x (v128.load offset=0x118C40 (local.get $b)))
          (local.set $p
            (f64x2.add (v128.load offset=0x1188C0 (local.get $b))
              (f64x2.add (f64x2.mul (local.get $p) (local.get $in)) (v128.and (local.get $x) (local.get $g)))))
          (v128.store offset=0x1188C0 (local.get $b) (local.get $p))
          ;; the squeeze
          (local.set $u0 (v128.load offset=0x1181C0 (local.get $b)))
          (local.set $v0 (v128.load offset=0x118460 (local.get $b)))
          (local.set $w0 (v128.load offset=0x118700 (local.get $b)))
          (local.set $d
            (f64x2.pmax (v128.const f64x2 0 0)
              (f64x2.add
                (f64x2.add (f64x2.sub (local.get $u0) (local.get $u1))
                  (f64x2.mul (f64x2.sub (local.get $v0) (local.get $v1)) (local.get $vrxy)))
                (f64x2.mul (f64x2.sub (local.get $w0) (local.get $w1)) (local.get $vrxz)))))
          (local.set $q
            (f64x2.add (local.get $p)
              (v128.and (local.get $g)
                (f64x2.mul (f64x2.mul (local.get $mr) (local.get $d))
                  (f64x2.add (f64x2.add (local.get $d) (local.get $d)) (v128.load offset=0x118B60 (local.get $b)))))))
          (v128.store offset=0x1189A0 (local.get $b)
            (f64x2.add (v128.load offset=0x1189A0 (local.get $b)) (local.get $q)))
          ;; the lower x faces
          (v128.store offset=0x1180E0 (local.get $b)
            (f64x2.add (v128.load offset=0x1180E0 (local.get $b)) (local.get $u0)))
          (local.set $s (v128.load offset=0x1182A0 (local.get $b)))
          (v128.store offset=0x1181C0 (local.get $b)
            (f64x2.add (local.get $u0)
              (v128.and (f64x2.gt (local.get $s) (v128.const f64x2 0 0))
                (f64x2.add
                  (f64x2.mul (local.get $s)
                    (f64x2.sub
                      (i8x16.shuffle 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 (local.get $qp) (local.get $q))
                      (local.get $q)))
                  (local.get $vhx)))))
          (local.set $qp (local.get $q))
          ;; the lower y faces
          (v128.store offset=0x118380 (local.get $b)
            (f64x2.add (v128.load offset=0x118380 (local.get $b)) (local.get $v0)))
          (local.set $s (v128.load offset=0x118540 (local.get $b)))
          (v128.store offset=0x118460 (local.get $b)
            (f64x2.add (local.get $v0)
              (v128.and (f64x2.gt (local.get $s) (v128.const f64x2 0 0))
                (f64x2.add
                  (f64x2.mul (local.get $s) (f64x2.sub (v128.load offset=0x3C2900 (local.get $l)) (local.get $q)))
                  (local.get $vhy)))))
          (v128.store offset=0x3C29E0 (local.get $l) (local.get $q))
          ;; the lower z faces
          (local.set $z (f64x2.add (local.get $q) (v128.andnot (local.get $x) (local.get $g))))
          (v128.store offset=0x118620 (local.get $b)
            (f64x2.add (v128.load offset=0x118620 (local.get $b)) (local.get $w0)))
          (local.set $s (v128.load offset=0x1187E0 (local.get $b)))
          (v128.store offset=0x118700 (local.get $b)
            (f64x2.add (local.get $w0)
              (v128.and (f64x2.gt (local.get $s) (v128.const f64x2 0 0))
                (f64x2.sub
                  (f64x2.mul (local.get $s) (f64x2.sub (v128.load offset=0x3C5B00 (local.get $l)) (local.get $z)))
                  (local.get $vhz)))))
          (v128.store offset=0x3C5B00 (local.get $l) (local.get $z))
          (local.set $l (i32.add (local.get $l) (i32.const 16)))
          (local.set $bp (i32.add (local.get $bp) (i32.const 16)))
          (local.set $bu (i32.add (local.get $bu) (i32.const 16)))
          (local.set $b (i32.add (local.get $b) (i32.const 16)))
          (br_if $il (i32.lt_u (local.get $b) (local.get $e))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br $jl)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $kl)))
    (local.set $m (i32.sub (local.get $m) (i32.const 1)))
    (br $ml))))

;; $b_mean(K, fm, tx, ty, tz): the walk's end (B3; referee step 3). The mean speed of every face goes to the flow's
;; UX, UY, UZ and stays in the record; SP becomes the mean pressure where the composite is full, else 0.0; cour, the
;; head's, is the greatest abs(speed) times its tick over the edge, by > from 0.0. A pair's upper lane past an odd
;; row writes the 0 of the wall, or a face that the next row writes after it.
(func $b_mean (param $K i32) (param $fm f64) (param $tx f64) (param $ty f64) (param $tz f64)
  (local $nx8 i32) (local $ny i32) (local $w16 i32) (local $k i32) (local $j i32)
  (local $c8 i32) (local $fx i32) (local $fy i32) (local $r i32) (local $b i32) (local $e i32) (local $s i32)
  (local $vf v128) (local $vx v128) (local $vy v128) (local $vz v128) (local $t v128) (local $m v128)
  (local $a f64) (local $z f64)
  (local.set $nx8 (i32.shl (i32.load offset=12 (global.get $FW5)) (i32.const 3)))
  (local.set $ny (i32.load offset=16 (global.get $FW5)))
  (local.set $w16 (i32.and (i32.add (local.get $nx8) (i32.const 8)) (i32.const -16)))
  (local.set $vf (f64x2.splat (local.get $fm)))
  (local.set $vx (f64x2.splat (local.get $tx)))
  (local.set $vy (f64x2.splat (local.get $ty)))
  (local.set $vz (f64x2.splat (local.get $tz)))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $K)))
    (local.set $j (i32.const 0))
    (local.set $r (i32.add (global.get $BW5) (i32.mul (local.get $k) (i32.const 0x191A0))))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $b (local.get $r))
      (local.set $e (i32.add (local.get $r) (local.get $w16)))
      (local.set $s (i32.const 0))
      (loop $pl
        (local.set $t (f64x2.div (v128.load offset=0x1180E0 (local.get $b)) (local.get $vf)))
        (v128.store offset=0x1181C0 (local.get $b) (local.get $t))
        (v128.store (i32.add (i32.add (global.get $aUX) (local.get $fx)) (local.get $s)) (local.get $t))
        (local.set $m (f64x2.pmax (local.get $m) (f64x2.mul (f64x2.abs (local.get $t)) (local.get $vx))))
        (local.set $t (f64x2.div (v128.load offset=0x118380 (local.get $b)) (local.get $vf)))
        (v128.store offset=0x118460 (local.get $b) (local.get $t))
        (v128.store (i32.add (i32.add (global.get $aUY) (local.get $fy)) (local.get $s)) (local.get $t))
        (local.set $m (f64x2.pmax (local.get $m) (f64x2.mul (f64x2.abs (local.get $t)) (local.get $vy))))
        (local.set $t (f64x2.div (v128.load offset=0x118620 (local.get $b)) (local.get $vf)))
        (v128.store offset=0x118700 (local.get $b) (local.get $t))
        (v128.store (i32.add (i32.add (global.get $aUZ) (local.get $c8)) (local.get $s)) (local.get $t))
        (local.set $m (f64x2.pmax (local.get $m) (f64x2.mul (f64x2.abs (local.get $t)) (local.get $vz))))
        ;; a full composite is one whose mass goes up
        (v128.store offset=0x1189A0 (local.get $b)
          (v128.and (f64x2.div (v128.load offset=0x1189A0 (local.get $b)) (local.get $vf))
            (f64x2.ne (v128.load offset=0x118D20 (local.get $b)) (v128.const f64x2 0 0))))
        (local.set $s (i32.add (local.get $s) (i32.const 16)))
        (local.set $b (i32.add (local.get $b) (i32.const 16)))
        (br_if $pl (i32.lt_u (local.get $b) (local.get $e))))
      (local.set $c8 (i32.add (local.get $c8) (local.get $nx8)))
      (local.set $fx (i32.add (i32.add (local.get $fx) (local.get $nx8)) (i32.const 8)))
      (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
      (local.set $r (i32.add (local.get $r) (i32.const 3808)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))
  (local.set $a (f64x2.extract_lane 0 (local.get $m)))
  (local.set $z (f64x2.extract_lane 1 (local.get $m)))
  (f64.store offset=0x3C0040 (global.get $BW5)
    (select (local.get $z) (local.get $a) (f64.gt (local.get $z) (local.get $a)))))

;; ---------------------------------------------------------------------------------------------
;; the work, the pressure and the slip (B4, B5)

;; $b_whole(x) -> v128: N of each lane, as two integers of 64 bits. Where both are under 2^51 one addition
;; gives them, as in $f_n; else $f_n takes each lane, and its count of the amounts refused with it.
(func $b_whole (param $x v128) (result v128)
  (if (result v128)
    (i64x2.all_true (f64x2.lt (f64x2.abs (local.get $x)) (v128.const f64x2 0x1p51 0x1p51)))
    (then
      (i64x2.sub (f64x2.add (local.get $x) (v128.const f64x2 0x1.8p52 0x1.8p52))
        (v128.const i64x2 0x4338000000000000 0x4338000000000000)))
    (else
      (i64x2.replace_lane 1 (i64x2.splat (call $f_n (f64x2.extract_lane 0 (local.get $x))))
        (call $f_n (f64x2.extract_lane 1 (local.get $x)))))))

;; $b_push1(mb, ma, sb, sa, w) -> v128: a face's work, the amount b loses and a gains, a lane a face: where w is not
;; 0 and s = mb + ma is over 0, q = mb/s and N((((1 - q) sb + q sa) w) 2^18); else 0.
(func $b_push1 (param $mb v128) (param $ma v128) (param $sb v128) (param $sa v128) (param $w v128) (result v128)
  (local $s v128) (local $q v128)
  (local.set $s (f64x2.add (local.get $mb) (local.get $ma)))
  (local.set $q (f64x2.div (local.get $mb) (local.get $s)))
  (call $b_whole
    (v128.and
      (f64x2.mul
        (f64x2.mul
          (f64x2.add
            (f64x2.mul (f64x2.sub (v128.const f64x2 1 1) (local.get $q)) (local.get $sb))
            (f64x2.mul (local.get $q) (local.get $sa)))
          (local.get $w))
        (v128.const f64x2 262144 262144))
      (v128.and (f64x2.ne (local.get $w) (v128.const f64x2 0 0))
        (f64x2.gt (local.get $s) (v128.const f64x2 0 0))))))

;; $b_work(K, D): THE WORK of the pressure on the water that crossed (B4; referee step 5), after the transport and
;; before the read. The masses the carry left go to MR as doubles; then each lower face's amount, one whole number,
;; to AU, AV, AW as an integer; then every composite's energy takes its three lower faces' and gives its three
;; upper ones'. Integer sums have no order. Reads WVX, WVY, WVZ, M, the records' speeds and SP. Writes E.
(func $b_work (param $K i32) (param $D f64)
  (local $nx8 i32) (local $ny i32) (local $w16 i32) (local $k i32) (local $j i32)
  (local $c8 i32) (local $fx i32) (local $fy i32) (local $r i32) (local $b i32) (local $bp i32) (local $bu i32)
  (local $e i32) (local $s i32)
  (local $vx v128) (local $vy v128) (local $vz v128) (local $ma v128) (local $sa v128)
  (local.set $nx8 (i32.shl (i32.load offset=12 (global.get $FW5)) (i32.const 3)))
  (local.set $ny (i32.load offset=16 (global.get $FW5)))
  (local.set $w16 (i32.and (i32.add (local.get $nx8) (i32.const 8)) (i32.const -16)))
  (local.set $vx (f64x2.splat (f64.div (local.get $D) (f64.load offset=48 (global.get $FW5)))))
  (local.set $vy (f64x2.splat (f64.div (local.get $D) (f64.load offset=56 (global.get $FW5)))))
  (local.set $vz (f64x2.splat (f64.div (local.get $D) (f64.load offset=64 (global.get $FW5)))))
  ;; the masses, then the faces' amounts
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $K)))
    (local.set $j (i32.const 0))
    (local.set $r (i32.add (global.get $BW5) (i32.mul (local.get $k) (i32.const 0x191A0))))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $b (local.get $r))
      (local.set $e (i32.add (local.get $r) (local.get $nx8)))
      (local.set $s (i32.add (global.get $aM) (local.get $c8)))
      (loop $il
        (f64.store offset=0x118000 (local.get $b) (f64.convert_i64_s (i64.load (local.get $s))))
        (local.set $s (i32.add (local.get $s) (i32.const 8)))
        (local.set $b (i32.add (local.get $b) (i32.const 8)))
        (br_if $il (i32.lt_u (local.get $b) (local.get $e))))
      (local.set $b (local.get $r))
      (local.set $e (i32.add (local.get $r) (local.get $w16)))
      (local.set $s (i32.const 0))
      (loop $pl
        (local.set $ma (v128.load offset=0x118000 (local.get $b)))
        (local.set $sa (v128.load offset=0x1189A0 (local.get $b)))
        (v128.store offset=0x1180E0 (local.get $b)
          (call $b_push1 (v128.load offset=0x117FF8 (local.get $b)) (local.get $ma)
            (v128.load offset=0x118998 (local.get $b)) (local.get $sa)
            (f64x2.mul (f64x2.mul (v128.load offset=0x1181C0 (local.get $b)) (local.get $vx))
              (v128.load (i32.add (i32.add (global.get $aWVX) (local.get $fx)) (local.get $s))))))
        (v128.store offset=0x118380 (local.get $b)
          (call $b_push1 (v128.load offset=0x117120 (local.get $b)) (local.get $ma)
            (v128.load offset=0x117AC0 (local.get $b)) (local.get $sa)
            (f64x2.mul (f64x2.mul (v128.load offset=0x118460 (local.get $b)) (local.get $vy))
              (v128.load (i32.add (i32.add (global.get $aWVY) (local.get $fy)) (local.get $s))))))
        (v128.store offset=0x118620 (local.get $b)
          (call $b_push1 (v128.load offset=0xFEE60 (local.get $b)) (local.get $ma)
            (v128.load offset=0xFF800 (local.get $b)) (local.get $sa)
            (f64x2.mul (f64x2.mul (v128.load offset=0x118700 (local.get $b)) (local.get $vz))
              (v128.load (i32.add (i32.add (global.get $aWVZ) (local.get $c8)) (local.get $s))))))
        (local.set $s (i32.add (local.get $s) (i32.const 16)))
        (local.set $b (i32.add (local.get $b) (i32.const 16)))
        (br_if $pl (i32.lt_u (local.get $b) (local.get $e))))
      (local.set $c8 (i32.add (local.get $c8) (local.get $nx8)))
      (local.set $fx (i32.add (i32.add (local.get $fx) (local.get $nx8)) (i32.const 8)))
      (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
      (local.set $r (i32.add (local.get $r) (i32.const 3808)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))
  ;; the energies: E += AU - AU[upper] + AV - AV[upper] + AW - AW[upper]; past the box stands the record of zeros
  (local.set $k (i32.const 0))
  (local.set $c8 (i32.const 0))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $K)))
    (local.set $j (i32.const 0))
    (local.set $r (i32.add (global.get $BW5) (i32.mul (local.get $k) (i32.const 0x191A0))))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $b (local.get $r))
      (local.set $s (i32.add (global.get $BW5) (i32.const 0x2A5BE0)))
      (local.set $bp
        (select (i32.add (local.get $b) (i32.const 3808)) (local.get $s)
          (i32.lt_u (i32.add (local.get $j) (i32.const 1)) (local.get $ny))))
      (local.set $bu
        (select (i32.add (local.get $b) (i32.const 0x191A0)) (local.get $s)
          (i32.lt_u (i32.add (local.get $k) (i32.const 1)) (local.get $K))))
      (local.set $e (i32.add (local.get $r) (local.get $w16)))
      (local.set $s (i32.add (global.get $aE) (local.get $c8)))
      (loop $pl
        (v128.store (local.get $s)
          (i64x2.add (v128.load (local.get $s))
            (i64x2.add
              (i64x2.add
                (i64x2.sub (v128.load offset=0x1180E0 (local.get $b)) (v128.load offset=0x1180E8 (local.get $b)))
                (i64x2.sub (v128.load offset=0x118380 (local.get $b)) (v128.load offset=0x118380 (local.get $bp))))
              (i64x2.sub (v128.load offset=0x118620 (local.get $b)) (v128.load offset=0x118620 (local.get $bu))))))
        (local.set $s (i32.add (local.get $s) (i32.const 16)))
        (local.set $bp (i32.add (local.get $bp) (i32.const 16)))
        (local.set $bu (i32.add (local.get $bu) (i32.const 16)))
        (local.set $b (i32.add (local.get $b) (i32.const 16)))
        (br_if $pl (i32.lt_u (local.get $b) (local.get $e))))
      (local.set $c8 (i32.add (local.get $c8) (local.get $nx8)))
      (local.set $r (i32.add (local.get $r) (i32.const 3808)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl))))

;; $b_press(K, h, wt): the pressure the beat pushes with (B5; referee step 7). Q <- 0.0 everywhere. A composite that
;; was full before the read and is full after it: miss = PT - P, what the walk did not foresee; P <- SP + wt miss, PL
;; the same; SL += miss/h; MISS <- miss, 0.0 in a first beat. Every other: SL and MISS <- 0.0, and P and PL stay the
;; read's.   h: the last beat's length, s. wt: (m + 1)/(2 m).
(func $b_press (param $K i32) (param $h f64) (param $wt f64)
  (local $nc8 i32) (local $nx i32) (local $ny i32) (local $n i32) (local $c i32) (local $c8 i32) (local $s i32)
  (local $r i32) (local $b i32) (local $e i32) (local $j i32) (local $first i32) (local $ms f64) (local $p f64)
  (local.set $nc8 (i32.shl (i32.load offset=24 (global.get $FW5)) (i32.const 3)))
  (local.set $nx (i32.load offset=12 (global.get $FW5)))
  (local.set $ny (i32.load offset=16 (global.get $FW5)))
  (local.set $first (i32.eqz (i32.load offset=0x3C0004 (global.get $BW5))))
  (call $m_zero (global.get $aQ) (local.get $nc8))
  (local.set $r (global.get $BW5))
  (local.set $n (i32.mul (local.get $K) (local.get $ny)))
  (block $rd (loop $rl
    (br_if $rd (i32.eqz (local.get $n)))
    (local.set $b (local.get $r))
    (local.set $e (i32.add (local.get $r) (i32.shl (local.get $nx) (i32.const 3))))
    (loop $il
      (local.set $s (i32.add (global.get $BW5) (local.get $c8)))
      (if (i32.eq
            (i32.add (i32.load8_u (i32.add (global.get $aST0) (local.get $c)))
              (i32.load8_u (i32.add (global.get $aST) (local.get $c))))
            (i32.const 4))
        (then
          (local.set $ms
            (f64.sub (f64.load (i32.add (global.get $aPT) (local.get $c8)))
              (f64.load offset=0x1188C0 (local.get $b))))
          (local.set $p (f64.add (f64.load offset=0x1189A0 (local.get $b)) (f64.mul (local.get $wt) (local.get $ms))))
          (f64.store (i32.add (global.get $aP) (local.get $c8)) (local.get $p))
          (f64.store (i32.add (global.get $aPL) (local.get $c8)) (local.get $p))
          (f64.store offset=0x28000 (local.get $s)
            (f64.add (f64.load offset=0x28000 (local.get $s)) (f64.div (local.get $ms) (local.get $h))))  ;; SL
          (f64.store offset=0x50000 (local.get $s)
            (select (f64.const 0) (local.get $ms) (local.get $first))))  ;; MISS
        (else
          (f64.store offset=0x28000 (local.get $s) (f64.const 0))
          (f64.store offset=0x50000 (local.get $s) (f64.const 0))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
      (local.set $b (i32.add (local.get $b) (i32.const 8)))
      (br_if $il (i32.lt_u (local.get $b) (local.get $e))))
    ;; the next row, and over a layer's last the next layer's first
    (local.set $r (i32.add (local.get $r) (i32.const 3808)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (if (i32.eq (local.get $j) (local.get $ny))
      (then
        (local.set $r
          (i32.add (local.get $r) (i32.mul (i32.sub (i32.const 27) (local.get $ny)) (i32.const 3808))))
        (local.set $j (i32.const 0))))
    (local.set $n (i32.sub (local.get $n) (i32.const 1)))
    (br $rl)))
  ;; over the walked layers nothing was full
  (call $m_zero (i32.add (i32.add (global.get $BW5) (i32.const 0x28000)) (local.get $c8))
    (i32.sub (local.get $nc8) (local.get $c8)))
  (call $m_zero (i32.add (i32.add (global.get $BW5) (i32.const 0x50000)) (local.get $c8))
    (i32.sub (local.get $nc8) (local.get $c8))))

;; $b_quot(f, m, n) -> f64: the momentum of the level face at address f over the mass of the two composites beside it,
;; whose stores of M stand at m and n: q = fl(P)/fl(M + M); 0 where that mass is not over 0 (TOW.md, T1).
(func $b_quot (param $f i32) (param $m i32) (param $n i32) (result f64)
  (local $s i64)
  (local.set $s (i64.add (i64.load (local.get $m)) (i64.load (local.get $n))))
  (if (i64.le_s (local.get $s) (i64.const 0)) (then (return (f64.const 0))))
  (f64.div (f64.convert_i64_s (i64.load (local.get $f))) (f64.convert_i64_s (local.get $s))))

;; $b_quots(e, c8, i, j, nx, ny, fx, fy): $b_quot for the four level faces of the composite at c8, whose place in its
;; layer is (i, j) and whose lower faces stand at fx and fy: at e and e + 8 the lower and the upper x face's, at
;; e + 16 and e + 24 the lower and the upper y face's; 0 at a wall.
(func $b_quots (param $e i32) (param $c8 i32) (param $i i32) (param $j i32) (param $nx i32) (param $ny i32)
  (param $fx i32) (param $fy i32)
  (local $m i32) (local $n8 i32)
  (local.set $m (i32.add (global.get $aM) (local.get $c8)))
  (local.set $n8 (i32.shl (local.get $nx) (i32.const 3)))
  (f64.store (local.get $e)
    (if (result f64) (local.get $i)
      (then (call $b_quot (local.get $fx) (local.get $m) (i32.sub (local.get $m) (i32.const 8))))
      (else (f64.const 0))))
  (f64.store offset=8 (local.get $e)
    (if (result f64) (i32.lt_u (i32.add (local.get $i) (i32.const 1)) (local.get $nx))
      (then
        (call $b_quot (i32.add (local.get $fx) (i32.const 8)) (local.get $m)
          (i32.add (local.get $m) (i32.const 8))))
      (else (f64.const 0))))
  (f64.store offset=16 (local.get $e)
    (if (result f64) (local.get $j)
      (then (call $b_quot (local.get $fy) (local.get $m) (i32.sub (local.get $m) (local.get $n8))))
      (else (f64.const 0))))
  (f64.store offset=24 (local.get $e)
    (if (result f64) (i32.lt_u (i32.add (local.get $j) (i32.const 1)) (local.get $ny))
      (then
        (call $b_quot (i32.add (local.get $fy) (local.get $n8)) (local.get $m)
          (i32.add (local.get $m) (local.get $n8))))
      (else (f64.const 0)))))

;; $b_tow1(f, up, x, y, u, w): X = N(x u) - N(y w), what goes from the level face at address f to the same face one
;; layer up, up bytes on: x is f's own q and u the mass that goes up, y the upper face's q and w what comes down.
(func $b_tow1 (param $f i32) (param $up i32) (param $x f64) (param $y f64) (param $u f64) (param $w f64)
  (local $d i64)
  (local.set $d
    (i64.sub (call $f_n (f64.mul (local.get $x) (local.get $u)))
      (call $f_n (f64.mul (local.get $y) (local.get $w)))))
  (if (i64.ne (local.get $d) (i64.const 0))
    (then
      (local.set $up (i32.add (local.get $f) (local.get $up)))
      (i64.store (local.get $f) (i64.sub (i64.load (local.get $f)) (local.get $d)))
      (i64.store (local.get $up) (i64.add (i64.load (local.get $up)) (local.get $d))))))

;; $b_tow(p): THE TOW (TOW.md, T1), once a beat, after the exchanges. For every entry of the slip's list up to p, U
;; @48 went up from b and W @56 came down to it from the composite above, all ticks together. Each takes its share of
;; the motion along the layer from the four level faces of the composite it left to the same faces of the other. A
;; composite's level motion stands on its four level faces, and a face's mass is half of each composite beside it. So
;; of a face's momentum the share that goes is the mass that goes over the mass of the two, as both stood before the
;; slip, and what stays moves as fast as before. Writes PX and PY; their sums keep still.
(func $b_tow (param $p i32)
  (local $e i32) (local $f i32) (local $lx i32) (local $ly i32) (local $n8 i32) (local $u f64) (local $w f64)
  (local.set $n8 (i32.shl (i32.load offset=12 (global.get $FW5)) (i32.const 3)))
  ;; a layer of x faces is SZ + ny of them, a layer of y faces SZ + nx
  (local.set $lx (i32.shl (i32.load offset=28 (global.get $FW5)) (i32.const 3)))
  (local.set $ly (i32.add (local.get $lx) (local.get $n8)))
  (local.set $lx (i32.add (local.get $lx) (i32.shl (i32.load offset=16 (global.get $FW5)) (i32.const 3))))
  (local.set $e (i32.add (global.get $BW5) (i32.const 0x118000)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $e) (local.get $p)))
    (local.set $u (f64.convert_i64_s (i64.load offset=48 (local.get $e))))
    (local.set $w (f64.convert_i64_s (i64.load offset=56 (local.get $e))))
    (if (i32.or (f64.ne (local.get $u) (f64.const 0)) (f64.ne (local.get $w) (f64.const 0)))
      (then
        (local.set $f (i32.load offset=64 (local.get $e)))
        (call $b_tow1 (local.get $f) (local.get $lx)
          (f64.load offset=72 (local.get $e)) (f64.load offset=104 (local.get $e)) (local.get $u) (local.get $w))
        (call $b_tow1 (i32.add (local.get $f) (i32.const 8)) (local.get $lx)
          (f64.load offset=80 (local.get $e)) (f64.load offset=112 (local.get $e)) (local.get $u) (local.get $w))
        (local.set $f (i32.load offset=68 (local.get $e)))
        (call $b_tow1 (local.get $f) (local.get $ly)
          (f64.load offset=88 (local.get $e)) (f64.load offset=120 (local.get $e)) (local.get $u) (local.get $w))
        (call $b_tow1 (i32.add (local.get $f) (local.get $n8)) (local.get $ly)
          (f64.load offset=96 (local.get $e)) (f64.load offset=128 (local.get $e)) (local.get $u) (local.get $w))))
    (local.set $e (i32.add (local.get $e) (i32.const 136)))
    (br $l))))

;; $b_give(p, n): the entries of the slip's list from its start to p, laid n times (B5; $b_slip). An entry is 136
;; bytes: b8 i32 @0; kind i32 @4, bit 0 where steam enters a full composite, bit 1 at the top; dM i64 @8 and dE i64
;; @16, what goes up through b's upper face; and for bit 0 what the amount is formed from: dm f64 @24, dP f64 @32,
;; the energy a kilogram takes with it f64 @40; and what the tow reads: U i64 @48 and W i64 @56, the mass that goes up
;; from b and that comes down to it in the whole beat; i32 @64 and @68 the places of b's lower x and y faces; and f64
;; the motion a kilogram on the four level faces, of b @72 and of the composite above @104. Where bit
;; 0 stands in any entry n is 1 a call, and that entry's steam is formed anew at each: at most a quarter of the steam
;; that the composite above then holds, by the pressures. Writes M, E and those entries' U.
(func $b_give (param $p i32) (param $n i64)
  (local $e i32) (local $b8 i32) (local $a8 i32) (local $kind i32) (local $sz8 i32)
  (local $dm i64) (local $de i64) (local $di i64) (local $m f64) (local $cap f64)
  (local.set $sz8 (i32.shl (i32.load offset=28 (global.get $FW5)) (i32.const 3)))
  (local.set $e (i32.add (global.get $BW5) (i32.const 0x118000)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $e) (local.get $p)))
    (local.set $b8 (i32.load (local.get $e)))
    (local.set $kind (i32.load offset=4 (local.get $e)))
    (local.set $a8 (i32.add (local.get $b8) (local.get $sz8)))
    (local.set $dm (i64.mul (i64.load offset=8 (local.get $e)) (local.get $n)))
    (local.set $de (i64.mul (i64.load offset=16 (local.get $e)) (local.get $n)))
    (if (i32.and (local.get $kind) (i32.const 1))
      (then
        ;; dm at most 0.25 (M[a] R40) XV[a] dP/PT[a];  Dm = N(dm S40);  De = N((Dm R40) (UL + pb vv + KS + GZ) S18)
        (local.set $m (f64.load offset=24 (local.get $e)))
        (local.set $cap
          (f64.div
            (f64.mul
              (f64.mul
                (f64.mul (f64.const 0.25)
                  (f64.mul (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $a8))))
                    (f64.const 0x1p-40)))
                (f64.load (i32.add (global.get $aXV) (local.get $a8))))
              (f64.load offset=32 (local.get $e)))
            (f64.load (i32.add (global.get $aPT) (local.get $a8)))))
        (if (f64.gt (local.get $m) (local.get $cap)) (then (local.set $m (local.get $cap))))
        (local.set $di (call $f_n (f64.mul (local.get $m) (f64.const 1099511627776))))
        (local.set $dm (i64.add (local.get $dm) (local.get $di)))
        (i64.store offset=48 (local.get $e) (i64.add (i64.load offset=48 (local.get $e)) (local.get $di)))
        (local.set $de
          (i64.add (local.get $de)
            (call $f_n
              (f64.mul
                (f64.mul (f64.mul (f64.convert_i64_s (local.get $di)) (f64.const 0x1p-40))
                  (f64.load offset=40 (local.get $e)))
                (f64.const 262144)))))))
    (i64.store (i32.add (global.get $aM) (local.get $b8))
      (i64.sub (i64.load (i32.add (global.get $aM) (local.get $b8))) (local.get $dm)))
    (i64.store (i32.add (global.get $aE) (local.get $b8))
      (i64.sub (i64.load (i32.add (global.get $aE) (local.get $b8))) (local.get $de)))
    (if (i32.eqz (i32.and (local.get $kind) (i32.const 2)))
      (then
        (i64.store (i32.add (global.get $aM) (local.get $a8))
          (i64.add (i64.load (i32.add (global.get $aM) (local.get $a8))) (local.get $dm)))
        (i64.store (i32.add (global.get $aE) (local.get $a8))
          (i64.add (i64.load (i32.add (global.get $aE) (local.get $a8))) (local.get $de)))))
    (local.set $e (i32.add (local.get $e) (i32.const 136)))
    (br $l))))

;; $b_slip(dt, m): THE SLIP, m exchanges of $f_exch at the sound's tick (B5; FLOW.md B8; referee step 8), and the tow
;; of the motion along the layers (TOW.md, T1). The bits of M and E are m calls' of $f_exch, formed once. An exchange
;; reads the last read's words, the faces' speeds and the medium, and none of them moves in a beat's slip; the one
;; store it reads is the mass of a full composite that steam enters. So every pair's amounts are formed once, in the
;; order of the index, and listed; where no steam enters a full composite the list is laid once, each amount m times
;; over, and else m times, that steam formed at each. A composite's loss through the lid goes to the accounts m times,
;; and leaves its motion. An amount that $f_n refuses is counted m times, one of the tow once.
(func $b_slip (param $dt f64) (param $m i32)
  (local $o i32) (local $nz i32) (local $sz i32) (local $sz8 i32) (local $kb i32) (local $q i32)
  (local $b i32) (local $b8 i32) (local $a i32) (local $a8 i32) (local $top i32) (local $full i32) (local $kind i32)
  (local $lid i32) (local $l i32) (local $any i32)
  (local $dx f64) (local $dz f64) (local $g f64) (local $pamb f64) (local $dtz f64)
  (local $pb f64) (local $vv f64) (local $share f64) (local $dp f64) (local $w f64) (local $cs f64) (local $ub f64)
  (local $dm f64) (local $r f64) (local $cap f64) (local $dmr f64) (local $gzk f64) (local $ksb f64) (local $eb f64)
  (local $vl f64) (local $vh f64) (local $al f64) (local $ah f64) (local $dv f64)
  (local $dmi i64) (local $de i64) (local $dr i64) (local $mu i64) (local $md i64) (local $bad i64)
  (local $up i64) (local $nx i32) (local $ny i32) (local $i i32) (local $j i32) (local $fx i32) (local $fy i32)
  (local.set $o (global.get $FW5))
  (local.set $nx (i32.load offset=12 (local.get $o)))
  (local.set $ny (i32.load offset=16 (local.get $o)))
  (local.set $nz (i32.load offset=20 (local.get $o)))
  (local.set $sz (i32.load offset=28 (local.get $o)))
  (local.set $sz8 (i32.shl (local.get $sz) (i32.const 3)))
  (local.set $lid (i32.load offset=32 (local.get $o)))
  (local.set $dx (f64.load offset=48 (local.get $o)))
  (local.set $dz (f64.load offset=64 (local.get $o)))
  (local.set $pamb (f64.load offset=72 (local.get $o)))
  (local.set $g (f64.load offset=80 (local.get $o)))
  (local.set $dtz (f64.div (local.get $dt) (local.get $dz)))
  (local.set $bad (i64.load offset=224 (local.get $o)))
  (local.set $l (i32.add (global.get $BW5) (i32.const 0x118000)))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $kb) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $kb)) (i32.const 1))
      (then
        ;; a layer at rest holds no full composite
        (local.set $b (i32.add (local.get $b) (local.get $sz)))
        (local.set $b8 (i32.add (local.get $b8) (local.get $sz8)))
        (local.set $kb (i32.add (local.get $kb) (i32.const 1)))
        (br $kl)))
    (local.set $top (i32.eq (local.get $kb) (i32.sub (local.get $nz) (i32.const 1))))
    (local.set $gzk (f64.load offset=304 (i32.add (local.get $o) (i32.shl (local.get $kb) (i32.const 3)))))
    (local.set $q (i32.const 0))
    (block $qd (loop $ql
      (br_if $qd (i32.ge_u (local.get $q) (local.get $sz)))
      (block $next
        (br_if $next (i32.ne (i32.load8_u (i32.add (global.get $aST) (local.get $b))) (i32.const 2)))
        (local.set $a (i32.add (local.get $b) (local.get $sz)))
        (local.set $a8 (i32.add (local.get $b8) (local.get $sz8)))
        (local.set $kind (i32.const 0))
        (local.set $mu (i64.const 0))
        (local.set $up (i64.const 0))
        (local.set $md (i64.const 0))
        (local.set $de (i64.const 0))
        ;; steam rises: where LPH[b] = 0, and at the top where the lid is not sealed
        (if (i32.and (i32.eqz (i32.load8_u (i32.add (global.get $aLPH) (local.get $b))))
              (i32.or (i32.eqz (local.get $top)) (i32.ne (local.get $lid) (i32.const 0))))
          (then
            (local.set $pb (f64.load (i32.add (global.get $aPT) (local.get $b8))))
            (local.set $ksb (f64.load (i32.add (global.get $aKS) (local.get $b8))))
            (local.set $vv (f64.load (i32.add (global.get $aVL) (local.get $b8))))
            (local.set $full (i32.const 0))
            (if (i32.eqz (local.get $top))
              (then
                (local.set $full
                  (i32.eq (i32.load8_u (i32.add (global.get $aST) (local.get $a))) (i32.const 2)))))
            ;; share = full ? FV[a] : 1.0;  dP = pb - (full ? PT[a] + 0.5 g dz/vv : pamb)
            (if (local.get $full)
              (then
                (local.set $share (f64.load (i32.add (global.get $aFV) (local.get $a8))))
                (local.set $dp
                  (f64.sub (local.get $pb)
                    (f64.add (f64.load (i32.add (global.get $aPT) (local.get $a8)))
                      (f64.div (f64.mul (f64.mul (f64.const 0.5) (local.get $g)) (local.get $dz))
                        (local.get $vv))))))
              (else
                (local.set $share (f64.const 1))
                (local.set $dp (f64.sub (local.get $pb) (local.get $pamb)))))
            (if (i32.and (f64.gt (local.get $dp) (f64.const 0)) (f64.gt (local.get $share) (f64.const 0)))
              (then
                ;; w = sqrt(2.0 dP vv), at most cs = sqrt(1.3 pb vv), less the face's own rise
                (local.set $w (f64.sqrt (f64.mul (f64.mul (f64.const 2) (local.get $dp)) (local.get $vv))))
                (local.set $cs (f64.sqrt (f64.mul (f64.mul (f64.const 1.3) (local.get $pb)) (local.get $vv))))
                (if (f64.gt (local.get $w) (local.get $cs)) (then (local.set $w (local.get $cs))))
                (local.set $ub (f64.const 0))
                (if (i32.eqz (local.get $top))
                  (then (local.set $ub (f64.load (i32.add (global.get $aUZ) (local.get $a8))))))
                (if (f64.gt (local.get $ub) (f64.const 0))
                  (then (local.set $w (f64.sub (local.get $w) (local.get $ub)))))
                (if (f64.gt (local.get $w) (f64.const 0))
                  (then
                    ;; dm = share w dtz/vv, at most cap = ML[b] (r < 0.5 ? r : 0.5), r = dP/pb
                    (local.set $dm
                      (f64.div (f64.mul (f64.mul (local.get $share) (local.get $w)) (local.get $dtz))
                        (local.get $vv)))
                    (local.set $r (f64.div (local.get $dp) (local.get $pb)))
                    (local.set $cap
                      (f64.mul (f64.load (i32.add (global.get $aML) (local.get $b8)))
                        (select (local.get $r) (f64.const 0.5) (f64.lt (local.get $r) (f64.const 0.5)))))
                    (if (f64.gt (local.get $dm) (local.get $cap)) (then (local.set $dm (local.get $cap))))
                    ;; what a kilogram takes with it: UL[b] + pb vv + KS[b] + GZ[kb]
                    (local.set $eb
                      (f64.add
                        (f64.add
                          (f64.add (f64.load (i32.add (global.get $aUL) (local.get $b8)))
                            (f64.mul (local.get $pb) (local.get $vv)))
                          (local.get $ksb))
                        (local.get $gzk)))
                    (if (local.get $full)
                      (then
                        ;; the cap of the composite above takes the mass it holds at each tick
                        (local.set $kind (i32.const 1))
                        (local.set $any (i32.const 1))
                        (f64.store offset=24 (local.get $l) (local.get $dm))
                        (f64.store offset=32 (local.get $l) (local.get $dp))
                        (f64.store offset=40 (local.get $l) (local.get $eb)))
                      (else
                        ;; Dm = N(dm S40);  dmr = Dm R40;  De = N(dmr eb S18)
                        (local.set $dmi (call $f_n (f64.mul (local.get $dm) (f64.const 1099511627776))))
                        (local.set $dmr (f64.mul (f64.convert_i64_s (local.get $dmi)) (f64.const 0x1p-40)))
                        (local.set $mu (local.get $dmi))
                        (local.set $de
                          (call $f_n (f64.mul (f64.mul (local.get $dmr) (local.get $eb)) (f64.const 262144))))
                        (if (local.get $top)
                          (then
                            (local.set $kind (i32.const 2))
                            (if (i32.and (i32.eq (local.get $lid) (i32.const 1)) (i32.load offset=40 (local.get $o)))
                              (then
                                ;; the condenser: the mass comes back as the dense phase, with
                                ;; Dr = N(dmr (hRet + KS[b] + GZ[kb]) S18)
                                (local.set $dr
                                  (call $f_n
                                    (f64.mul
                                      (f64.mul (local.get $dmr)
                                        (f64.add
                                          (f64.add (f64.load offset=152 (local.get $o)) (local.get $ksb))
                                          (local.get $gzk)))
                                      (f64.const 262144))))
                                (local.set $mu (i64.const 0))
                                (local.set $de (i64.sub (local.get $de) (local.get $dr)))
                                (call $f_addn (i32.const 13) (local.get $de) (local.get $m))  ;; lid
                                (call $f_addn (i32.const 2) (local.get $dmi) (local.get $m)))  ;; lidM
                              (else
                                ;; the vent: the steam is gone
                                (call $f_addn (i32.const 0) (local.get $dmi) (local.get $m))  ;; outM
                                (call $f_addn (i32.const 14) (local.get $de) (local.get $m)))))  ;; outE
                          (else (local.set $up (local.get $dmi))))))))))))
        ;; the heavy sinks: not at the top, with a pull, under a composite that holds water
        (block $sunk
          (br_if $sunk (local.get $top))
          (br_if $sunk (i32.eqz (f64.gt (local.get $g) (f64.const 0))))
          (br_if $sunk (i32.eqz (i32.load8_u (i32.add (global.get $aST) (local.get $a)))))
          (local.set $vl (f64.load (i32.add (global.get $aVL) (local.get $b8))))
          (local.set $vh (f64.load (i32.add (global.get $aVH) (local.get $a8))))
          (br_if $sunk (i32.eqz (f64.gt (local.get $vl) (f64.mul (local.get $vh) (f64.const 1.02)))))
          (local.set $ksb (f64.load (i32.add (global.get $aKS) (local.get $b8))))
          ;; al = XL[b] vl/VS[b];  ah = XH[a] vh/VS[a];  dV = slip sqrt(g dx (1.0 - vh/vl)) dtz al ah
          (local.set $al
            (f64.div (f64.mul (f64.load (i32.add (global.get $aXL) (local.get $b8))) (local.get $vl))
              (f64.load (i32.add (global.get $aVS) (local.get $b8)))))
          (local.set $ah
            (f64.div (f64.mul (f64.load (i32.add (global.get $aXH) (local.get $a8))) (local.get $vh))
              (f64.load (i32.add (global.get $aVS) (local.get $a8)))))
          (local.set $dv
            (f64.mul
              (f64.mul
                (f64.mul
                  (f64.mul (f64.const 0.35)
                    (f64.sqrt
                      (f64.mul (f64.mul (local.get $g) (local.get $dx))
                        (f64.sub (f64.const 1) (f64.div (local.get $vh) (local.get $vl))))))
                  (local.get $dtz))
                (local.get $al))
              (local.get $ah)))
          ;; at most a quarter of each phase's volume: capl = 0.25 ML[b] vl, caph = 0.25 MH[a] vh
          (local.set $cap
            (f64.mul (f64.mul (f64.const 0.25) (f64.load (i32.add (global.get $aML) (local.get $b8))))
              (local.get $vl)))
          (if (f64.gt (local.get $dv) (local.get $cap)) (then (local.set $dv (local.get $cap))))
          (local.set $cap
            (f64.mul (f64.mul (f64.const 0.25) (f64.load (i32.add (global.get $aMH) (local.get $a8))))
              (local.get $vh)))
          (if (f64.gt (local.get $dv) (local.get $cap)) (then (local.set $dv (local.get $cap))))
          ;; Mu = N(dV/vl S40) goes up, Md = N(dV/vh S40) comes down, each with its own energy at its layer's height
          (local.set $dmi
            (call $f_n (f64.mul (f64.div (local.get $dv) (local.get $vl)) (f64.const 1099511627776))))
          (local.set $md
            (call $f_n (f64.mul (f64.div (local.get $dv) (local.get $vh)) (f64.const 1099511627776))))
          (local.set $mu (i64.add (local.get $mu) (i64.sub (local.get $dmi) (local.get $md))))
          (local.set $up (i64.add (local.get $up) (local.get $dmi)))
          (local.set $de
            (i64.add (local.get $de)
              (call $f_n
                (f64.mul
                  (f64.mul (f64.mul (f64.convert_i64_s (local.get $dmi)) (f64.const 0x1p-40))
                    (f64.add
                      (f64.add (f64.load (i32.add (global.get $aUL) (local.get $b8))) (local.get $ksb))
                      (local.get $gzk)))
                  (f64.const 262144)))))
          (local.set $de
            (i64.sub (local.get $de)
              (call $f_n
                (f64.mul
                  (f64.mul (f64.mul (f64.convert_i64_s (local.get $md)) (f64.const 0x1p-40))
                    (f64.add
                      (f64.add (f64.load (i32.add (global.get $aUH) (local.get $a8)))
                        (f64.load (i32.add (global.get $aKS) (local.get $a8))))
                      (f64.load offset=312 (i32.add (local.get $o) (i32.shl (local.get $kb) (i32.const 3))))))
                  (f64.const 262144))))))  ;; GZ[kb + 1]
        ;; the pair is listed where it moves anything
        (br_if $next
          (i32.and (i32.eqz (i32.and (local.get $kind) (i32.const 1)))
            (i64.eqz (i64.or (i64.or (local.get $mu) (local.get $de)) (i64.or (local.get $up) (local.get $md))))))
        (i32.store (local.get $l) (local.get $b8))
        (i32.store offset=4 (local.get $l) (local.get $kind))
        (i64.store offset=8 (local.get $l) (local.get $mu))
        (i64.store offset=16 (local.get $l) (local.get $de))
        ;; what the tow reads, before any amount is laid: the whole beat's masses, and each face's motion a kilogram
        (i64.store offset=48 (local.get $l) (i64.mul (local.get $up) (i64.extend_i32_u (local.get $m))))
        (i64.store offset=56 (local.get $l) (i64.mul (local.get $md) (i64.extend_i32_u (local.get $m))))
        (local.set $j (i32.div_u (local.get $q) (local.get $nx)))
        (local.set $i (i32.sub (local.get $q) (i32.mul (local.get $j) (local.get $nx))))
        ;; fx = b + kb ny + j;  fy = b + kb nx
        (local.set $fx
          (i32.add (i32.add (global.get $aPX) (local.get $b8))
            (i32.shl (i32.add (i32.mul (local.get $kb) (local.get $ny)) (local.get $j)) (i32.const 3))))
        (local.set $fy
          (i32.add (i32.add (global.get $aPY) (local.get $b8))
            (i32.shl (i32.mul (local.get $kb) (local.get $nx)) (i32.const 3))))
        (i32.store offset=64 (local.get $l) (local.get $fx))
        (i32.store offset=68 (local.get $l) (local.get $fy))
        (if (i32.or (i32.and (local.get $kind) (i32.const 1)) (i64.ne (local.get $up) (i64.const 0)))
          (then
            (call $b_quots (i32.add (local.get $l) (i32.const 72)) (local.get $b8) (local.get $i) (local.get $j)
              (local.get $nx) (local.get $ny) (local.get $fx) (local.get $fy)))
          (else (call $m_zero (i32.add (local.get $l) (i32.const 72)) (i32.const 32))))
        (if (i64.ne (local.get $md) (i64.const 0))
          (then
            (call $b_quots (i32.add (local.get $l) (i32.const 104)) (local.get $a8) (local.get $i) (local.get $j)
              (local.get $nx) (local.get $ny)
              (i32.add (local.get $fx) (i32.add (local.get $sz8) (i32.shl (local.get $ny) (i32.const 3))))
              (i32.add (local.get $fy) (i32.add (local.get $sz8) (i32.shl (local.get $nx) (i32.const 3))))))
          (else (call $m_zero (i32.add (local.get $l) (i32.const 104)) (i32.const 32))))
        (local.set $l (i32.add (local.get $l) (i32.const 136))))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (local.set $b8 (i32.add (local.get $b8) (i32.const 8)))
      (local.set $q (i32.add (local.get $q) (i32.const 1)))
      (br $ql)))
    (local.set $kb (i32.add (local.get $kb) (i32.const 1)))
    (br $kl)))
  ;; the amounts refused above, once for each of the other ticks
  (i64.store offset=224 (local.get $o)
    (i64.add (i64.load offset=224 (local.get $o))
      (i64.mul (i64.sub (i64.load offset=224 (local.get $o)) (local.get $bad))
        (i64.extend_i32_u (i32.sub (local.get $m) (i32.const 1))))))
  (if (local.get $any)
    (then
      (loop $ml
        (call $b_give (local.get $l) (i64.const 1))
        (local.set $m (i32.sub (local.get $m) (i32.const 1)))
        (br_if $ml (local.get $m))))
    (else (call $b_give (local.get $l) (i64.extend_i32_u (local.get $m)))))
  (call $b_tow (local.get $l)))

;; ---------------------------------------------------------------------------------------------
;; the looks and the beat (B5, B6)

;; $b_look1(c, r): the three looks of composite c (B6; referee step 9), in the order temperature, density, pressure,
;; each taking the head's look and who where it is over the look. A dry composite tells nothing.
;;   r: the beat's length over the last one's.
(func $b_look1 (param $c i32) (param $r f64)
  (local $h i32) (local $s i32) (local $c8 i32) (local $a f64) (local $sp f64)
  (if (i32.eqz (i32.load8_u (i32.add (global.get $aST) (local.get $c)))) (then (return)))
  (local.set $h (global.get $BW5))
  (local.set $c8 (i32.shl (local.get $c) (i32.const 3)))
  (local.set $s (i32.add (local.get $h) (local.get $c8)))
  (if (i32.eq (i32.load offset=0x3C0004 (local.get $h)) (i32.const 2))
    (then
      ;; abs((T - T1) - (T1 - T0) r)/aT
      (local.set $a
        (f64.div
          (f64.abs
            (f64.sub
              (f64.sub (f64.load (i32.add (global.get $aT) (local.get $c8))) (f64.load offset=0xA0000 (local.get $s)))
              (f64.mul (f64.sub (f64.load offset=0xA0000 (local.get $s)) (f64.load offset=0x78000 (local.get $s)))
                (local.get $r))))
          (f64.load offset=0x3C0048 (local.get $h))))
      (if (f64.gt (local.get $a) (f64.load offset=0x3C0038 (local.get $h)))
        (then
          (f64.store offset=0x3C0038 (local.get $h) (local.get $a))
          (i32.store offset=0x3C0008 (local.get $h) (i32.const 1))))
      ;; ((abs((M - D1) - (D1 - D0) r) R40) VS)/aR, the two differences whole
      (local.set $a
        (f64.div
          (f64.mul
            (f64.mul
              (f64.abs
                (f64.sub
                  (f64.convert_i64_s
                    (i64.sub (i64.load (i32.add (global.get $aM) (local.get $c8)))
                      (i64.load offset=0xF0000 (local.get $s))))
                  (f64.mul
                    (f64.convert_i64_s
                      (i64.sub (i64.load offset=0xF0000 (local.get $s)) (i64.load offset=0xC8000 (local.get $s))))
                    (local.get $r))))
              (f64.const 0x1p-40))
            (f64.load (i32.add (global.get $aVS) (local.get $c8))))
          (f64.load offset=0x3C0050 (local.get $h))))
      (if (f64.gt (local.get $a) (f64.load offset=0x3C0038 (local.get $h)))
        (then
          (f64.store offset=0x3C0038 (local.get $h) (local.get $a))
          (i32.store offset=0x3C0008 (local.get $h) (i32.const 2))))))
  ;; abs(MISS)/(aP (pmax - pamb)), where that span is over 0
  (local.set $sp
    (f64.sub (f64.load offset=176 (global.get $FW5)) (f64.load offset=72 (global.get $FW5))))
  (if (f64.gt (local.get $sp) (f64.const 0))
    (then
      (local.set $a
        (f64.div (f64.abs (f64.load offset=0x50000 (local.get $s)))
          (f64.mul (f64.load offset=0x3C0058 (local.get $h)) (local.get $sp))))
      (if (f64.gt (local.get $a) (f64.load offset=0x3C0038 (local.get $h)))
        (then
          (f64.store offset=0x3C0038 (local.get $h) (local.get $a))
          (i32.store offset=0x3C0008 (local.get $h) (i32.const 3)))))))

;; $b_looks(r): THE LOOKS of the beat that ended (B6). look, who <- the greatest look over its bar and its kind; then
;; T0 <- T1 <- T and D0 <- D1 <- M for every composite, the dry ones with them. The composites are taken by pairs: the
;; three looks of both at once, and only where one is over the greatest so far, or a difference of masses is past
;; 2^51, does $b_look1 take the two one after another. So look and who are the ones of the order of the index.
(func $b_looks (param $r f64)
  (local $h i32) (local $nc i32) (local $c i32) (local $s i32) (local $f i32) (local $c8 i32)
  (local $vr v128) (local $aT v128) (local $aR v128) (local $aP v128) (local $seen v128) (local $far v128)
  (local $look v128) (local $a v128) (local $t1 v128) (local $d1 v128) (local $x v128) (local $y v128) (local $sp f64)
  (local.set $h (global.get $BW5))
  (local.set $f (global.get $FW5))
  (local.set $nc (i32.load offset=24 (local.get $f)))
  (local.set $vr (f64x2.splat (local.get $r)))
  (local.set $aT (f64x2.splat (f64.load offset=0x3C0048 (local.get $h))))
  (local.set $aR (f64x2.splat (f64.load offset=0x3C0050 (local.get $h))))
  ;; with no span over 0 no pressure is over the bar: the divisor is infinite
  (local.set $sp (f64.sub (f64.load offset=176 (local.get $f)) (f64.load offset=72 (local.get $f))))
  (local.set $aP
    (f64x2.splat
      (select (f64.mul (f64.load offset=0x3C0058 (local.get $h)) (local.get $sp)) (f64.const inf)
        (f64.gt (local.get $sp) (f64.const 0)))))
  (local.set $seen
    (i64x2.splat
      (i64.sub (i64.const 0)
        (i64.extend_i32_u (i32.eq (i32.load offset=0x3C0004 (local.get $h)) (i32.const 2))))))
  (f64.store offset=0x3C0038 (local.get $h) (f64.const 0))
  (i32.store offset=0x3C0008 (local.get $h) (i32.const 0))
  (block $cd (loop $cl
    (br_if $cd (i32.ge_u (local.get $c) (local.get $nc)))
    (local.set $c8 (i32.shl (local.get $c) (i32.const 3)))
    (local.set $s (i32.add (local.get $h) (local.get $c8)))
    (local.set $t1 (v128.load offset=0xA0000 (local.get $s)))
    (local.set $d1 (v128.load offset=0xF0000 (local.get $s)))
    (if (i32.load16_u (i32.add (global.get $aST) (local.get $c)))
      (then
        (local.set $a
          (f64x2.div
            (f64x2.abs
              (f64x2.sub
                (f64x2.sub (v128.load (i32.add (global.get $aT) (local.get $c8))) (local.get $t1))
                (f64x2.mul (f64x2.sub (local.get $t1) (v128.load offset=0x78000 (local.get $s))) (local.get $vr))))
            (local.get $aT)))
        (local.set $x (i64x2.sub (v128.load (i32.add (global.get $aM) (local.get $c8))) (local.get $d1)))
        (local.set $y (i64x2.sub (local.get $d1) (v128.load offset=0xC8000 (local.get $s))))
        ;; a difference under 2^51 is a double by one integer sum and one difference
        (local.set $far
          (v128.or
            (i64x2.shr_u (i64x2.add (local.get $x) (v128.const i64x2 0x8000000000000 0x8000000000000)) (i32.const 52))
            (i64x2.shr_u (i64x2.add (local.get $y) (v128.const i64x2 0x8000000000000 0x8000000000000))
              (i32.const 52))))
        (local.set $a
          (v128.and (local.get $seen)
            (f64x2.pmax (local.get $a)
              (f64x2.div
                (f64x2.mul
                  (f64x2.mul
                    (f64x2.abs
                      (f64x2.sub
                        (f64x2.sub
                          (i64x2.add (local.get $x) (v128.const i64x2 0x4338000000000000 0x4338000000000000))
                          (v128.const f64x2 0x1.8p52 0x1.8p52))
                        (f64x2.mul
                          (f64x2.sub
                            (i64x2.add (local.get $y) (v128.const i64x2 0x4338000000000000 0x4338000000000000))
                            (v128.const f64x2 0x1.8p52 0x1.8p52))
                          (local.get $vr))))
                    (v128.const f64x2 0x1p-40 0x1p-40))
                  (v128.load (i32.add (global.get $aVS) (local.get $c8))))
                (local.get $aR)))))
        (local.set $a
          (f64x2.pmax (local.get $a)
            (f64x2.div (f64x2.abs (v128.load offset=0x50000 (local.get $s))) (local.get $aP))))
        (if (v128.any_true
              (v128.or (v128.and (local.get $seen) (local.get $far)) (f64x2.gt (local.get $a) (local.get $look))))
          (then
            (call $b_look1 (local.get $c) (local.get $r))
            (if (i32.lt_u (i32.add (local.get $c) (i32.const 1)) (local.get $nc))
              (then (call $b_look1 (i32.add (local.get $c) (i32.const 1)) (local.get $r))))
            (local.set $look (f64x2.splat (f64.load offset=0x3C0038 (local.get $h))))))))
    (if (i32.lt_u (i32.add (local.get $c) (i32.const 1)) (local.get $nc))
      (then
        (v128.store offset=0x78000 (local.get $s) (local.get $t1))
        (v128.store offset=0xA0000 (local.get $s) (v128.load (i32.add (global.get $aT) (local.get $c8))))
        (v128.store offset=0xC8000 (local.get $s) (local.get $d1))
        (v128.store offset=0xF0000 (local.get $s) (v128.load (i32.add (global.get $aM) (local.get $c8)))))
      (else
        ;; the last composite of an odd box, alone
        (f64.store offset=0x78000 (local.get $s) (f64x2.extract_lane 0 (local.get $t1)))
        (f64.store offset=0xA0000 (local.get $s) (f64.load (i32.add (global.get $aT) (local.get $c8))))
        (i64.store offset=0xC8000 (local.get $s) (i64x2.extract_lane 0 (local.get $d1)))
        (i64.store offset=0xF0000 (local.get $s) (i64.load (i32.add (global.get $aM) (local.get $c8))))))
    (local.set $c (i32.add (local.get $c) (i32.const 2)))
    (br $cl))))

;; $b_gain(c8, f, D) -> f64: what composite c8/8 gained a second over the beat that ended, its mass since D1 times the
;; double at f, ((M - D1) 2^-40 f)/D: a part of its room where f is VS, a pressure where f is C2.
;;   D: the beat's length, s.
(func $b_gain (param $c8 i32) (param $f i32) (param $D f64) (result f64)
  (f64.div
    (f64.mul
      (f64.mul
        (f64.convert_i64_s
          (i64.sub (i64.load (i32.add (global.get $aM) (local.get $c8)))
            (i64.load offset=0xF0000 (i32.add (global.get $BW5) (local.get $c8)))))
        (f64.const 0x1p-40))
      (f64.load (local.get $f)))
    (local.get $D)))

;; $b_cross(D, fm, dt) -> f64: THE CROSSING (B6; referee step 9): the time, s, for which a beat of many ticks stands,
;; by the gains of the beat that ended: the least over the box, infinite where nothing fills or opens. It reads the
;; masses of the last beat's end, D1, so it runs before $b_looks turns them over; before a first beat's end there are
;; none, and it is infinite.
;;   one that shares its room and gains: the time in which its condensed water fills it, less a tick
;;   a full one with no full one over it opens at the medium's pressure once the one over it holds less than 0.02 of a
;;   composite: half the time in which its pressure falls to there, or the time in which the one over it runs down to
;;   0.02, whichever is the longer
;; Lays the head's single: 6 where a composite was full before the read or after it, and not both; else the last count
;; less the beat's ticks, and at least 0. No NaN is among the terms, so the order is free.
;;   D: the length of the beat that ended, s. fm: its ticks. dt: the next tick, s.
(func $b_cross (param $D f64) (param $fm f64) (param $dt f64) (result f64)
  (local $h i32) (local $nc i32) (local $sz i32) (local $c i32) (local $c8 i32) (local $st i32) (local $up i32)
  (local $over i32) (local $turned i32) (local $seen i32)
  (local $cross f64) (local $g f64) (local $t f64) (local $bare f64) (local $pamb f64)
  (local.set $h (global.get $BW5))
  (local.set $nc (i32.load offset=24 (global.get $FW5)))
  (local.set $sz (i32.load offset=28 (global.get $FW5)))
  (local.set $pamb (f64.load offset=72 (global.get $FW5)))
  (local.set $seen (i32.load offset=0x3C0004 (local.get $h)))
  (local.set $cross (f64.const inf))
  (block $cd (loop $cl
    (br_if $cd (i32.ge_u (local.get $c) (local.get $nc)))
    (local.set $st (i32.load8_u (i32.add (global.get $aST) (local.get $c))))
    (local.set $turned
      (i32.or (local.get $turned)
        (i32.ne (i32.eq (local.get $st) (i32.const 2))
          (i32.eq (i32.load8_u (i32.add (global.get $aST0) (local.get $c))) (i32.const 2)))))
    (block $next
      (br_if $next (i32.or (i32.eqz (local.get $seen)) (i32.eqz (local.get $st))))
      (local.set $c8 (i32.shl (local.get $c) (i32.const 3)))
      (local.set $t (f64.const inf))
      (if (i32.eq (local.get $st) (i32.const 2))
        (then
          ;; what stands over it: 0 where nothing does
          (local.set $up (i32.add (local.get $c) (local.get $sz)))
          (local.set $over (i32.const 0))
          (if (i32.lt_u (local.get $up) (local.get $nc))
            (then (local.set $over (i32.load8_u (i32.add (global.get $aST) (local.get $up))))))
          (br_if $next (i32.eq (local.get $over) (i32.const 2)))
          (local.set $g
            (call $b_gain (local.get $c8) (i32.add (local.get $h) (local.get $c8)) (local.get $D)))
          (if (f64.le (f64.load (i32.add (global.get $aPT) (local.get $c8))) (local.get $pamb))
            (then (local.set $t (f64.const 0)))
            (else
              (if (f64.lt (local.get $g) (f64.const 0))
                (then
                  (local.set $t
                    (f64.div
                      (f64.mul (f64.const 0.5)
                        (f64.sub (f64.load (i32.add (global.get $aPT) (local.get $c8))) (local.get $pamb)))
                      (f64.neg (local.get $g))))))))
          (local.set $up (i32.shl (local.get $up) (i32.const 3)))
          (if (local.get $over)
            (then
              (local.set $bare (f64.load (i32.add (global.get $aPHI) (local.get $up))))
              (if (f64.ge (local.get $bare) (f64.const 0x1.47ae147ae147bp-6))
                (then
                  (local.set $g
                    (call $b_gain (local.get $up) (i32.add (global.get $aVS) (local.get $up)) (local.get $D)))
                  (local.set $bare
                    (select
                      (f64.div (f64.sub (local.get $bare) (f64.const 0x1.47ae147ae147bp-6)) (f64.neg (local.get $g)))
                      (f64.const inf) (f64.lt (local.get $g) (f64.const 0))))
                  (if (f64.gt (local.get $bare) (local.get $t)) (then (local.set $t (local.get $bare)))))))))
        (else
          (local.set $g
            (call $b_gain (local.get $c8) (i32.add (global.get $aVS) (local.get $c8)) (local.get $D)))
          (if (f64.gt (local.get $g) (f64.const 0))
            (then
              (local.set $t
                (f64.sub
                  (f64.div
                    (f64.sub (f64.const 1)
                      (f64.mul
                        (f64.mul (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $c8))))
                          (f64.const 0x1p-40))
                        (f64.load (i32.add (global.get $aVS) (local.get $c8)))))
                    (local.get $g))
                  (local.get $dt)))))))
      (if (f64.lt (local.get $t) (local.get $cross)) (then (local.set $cross (local.get $t)))))
    (local.set $c (i32.add (local.get $c) (i32.const 1)))
    (br $cl)))
  (local.set $c (i32.sub (i32.load offset=0x3C0060 (local.get $h)) (i32.trunc_f64_s (local.get $fm))))
  (i32.store offset=0x3C0060 (local.get $h)
    (select (i32.const 6)
      (select (local.get $c) (i32.const 0) (i32.gt_s (local.get $c) (i32.const 0)))
      (local.get $turned)))
  (local.get $cross))

;; $b_pick(fm, cross, dt): the next beat's ticks (B6; referee step 10). n, what the looks allow: the least of 8,
;; max(free, fm) + 1, floor(fm sqrt(1/look)) and floor(0.4/cour), and at least 1; a look or a cour of 0 sets no bound.
;; A look on a curve grows as the square of the step. The next beat is of n ticks, or of the whole ticks in the time
;; cross where they are less, at least 1; and of 1 while the head's single is over 0. Writes the head's mnext, and
;; free: n where the crossing cut it, else 0, so that the beat after a crossing has the length the looks allow.
(func $b_pick (param $fm f64) (param $cross f64) (param $dt f64)
  (local $h i32) (local $n f64) (local $x f64)
  (local.set $h (global.get $BW5))
  (local.set $n (f64.const 8))
  (local.set $x
    (f64.add (f64.max (f64.convert_i32_s (i32.load offset=0x3C001C (local.get $h))) (local.get $fm)) (f64.const 1)))
  (if (f64.lt (local.get $x) (local.get $n)) (then (local.set $n (local.get $x))))
  (local.set $x (f64.load offset=0x3C0038 (local.get $h)))
  (if (f64.gt (local.get $x) (f64.const 0))
    (then
      (local.set $x (f64.floor (f64.mul (local.get $fm) (f64.sqrt (f64.div (f64.const 1) (local.get $x))))))
      (if (f64.lt (local.get $x) (local.get $n)) (then (local.set $n (local.get $x))))))
  (local.set $x (f64.load offset=0x3C0040 (local.get $h)))
  (if (f64.gt (local.get $x) (f64.const 0))
    (then
      (local.set $x (f64.floor (f64.div (f64.const 0x1.999999999999ap-2) (local.get $x))))
      (if (f64.lt (local.get $x) (local.get $n)) (then (local.set $n (local.get $x))))))
  (if (f64.lt (local.get $n) (f64.const 1)) (then (local.set $n (f64.const 1))))
  ;; the crossing's cut
  (local.set $x (f64.floor (f64.div (local.get $cross) (local.get $dt))))
  (if (i32.load offset=0x3C0060 (local.get $h)) (then (local.set $x (f64.const 1))))
  (if (f64.lt (local.get $x) (f64.const 1)) (then (local.set $x (f64.const 1))))
  (if (f64.lt (local.get $x) (local.get $n))
    (then (i32.store offset=0x3C001C (local.get $h) (i32.trunc_f64_s (local.get $n))) (local.set $n (local.get $x)))
    (else (i32.store offset=0x3C001C (local.get $h) (i32.const 0))))
  (i32.store offset=0x3C0000 (local.get $h) (i32.trunc_f64_s (local.get $n))))

;; $b_beat(m, tmax): THE BEAT, m ticks of the sound and one of every pass of the flow (B3 to B6; referee, "A beat of
;; m ticks"). dt is the tick the fastest signal allows; where less than two such beats are left to tmax, half of what
;; is left, and where less than one is, all of it, so no sliver of a beat stands at a span's end.
;;   m: 1 to 8. tmax: s, over the time.
;; Must not break: the order of the passes; $fCap is 0.125 again after conduction, and $fQ is 0 after the guard.
(func $b_beat (param $m i32) (param $tmax f64)
  (local $o i32) (local $w i32) (local $K i32) (local $last i32)
  (local $fm f64) (local $dt f64) (local $left f64) (local $D f64) (local $h f64)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $tx f64) (local $ty f64) (local $tz f64) (local $cross f64)
  (local.set $o (global.get $FW5))
  (local.set $w (global.get $BW5))
  (local.set $fm (f64.convert_i32_s (local.get $m)))
  (local.set $dt (call $f_dt))
  (local.set $left (f64.sub (local.get $tmax) (f64.load offset=112 (local.get $o))))
  (if (f64.lt (local.get $left) (f64.mul (f64.mul (f64.const 2) (local.get $fm)) (local.get $dt)))
    (then
      (if (f64.le (local.get $left) (f64.mul (local.get $fm) (local.get $dt)))
        (then
          (local.set $last (i32.const 1))
          (local.set $dt (f64.div (local.get $left) (local.get $fm))))
        (else (local.set $dt (f64.div (local.get $left) (f64.mul (f64.const 2) (local.get $fm))))))))
  (local.set $D (f64.mul (local.get $fm) (local.get $dt)))
  (local.set $h
    (select (f64.load offset=0x3C0030 (local.get $w)) (local.get $D) (i32.load offset=0x3C0004 (local.get $w))))
  (local.set $dx (f64.load offset=48 (local.get $o)))
  (local.set $dy (f64.load offset=56 (local.get $o)))
  (local.set $dz (f64.load offset=64 (local.get $o)))
  (local.set $tx (f64.div (local.get $dt) (local.get $dx)))
  (local.set $ty (f64.div (local.get $dt) (local.get $dy)))
  (local.set $tz (f64.div (local.get $dt) (local.get $dz)))
  ;; 1. the sound walked alone, m ticks
  (call $f_rest)
  (call $f_vel)
  (local.set $K (call $b_top))
  (call $b_lay (local.get $K) (local.get $h) (local.get $fm) (local.get $tx) (local.get $ty) (local.get $tz))
  (call $b_walk (local.get $m) (local.get $K) (local.get $tx) (local.get $ty) (local.get $tz)
    (f64.div (local.get $dx) (local.get $dy)) (f64.div (local.get $dx) (local.get $dz))
    (f64.mul (local.get $dt) (f64.load offset=88 (local.get $o)))
    (f64.mul (local.get $dt) (f64.load offset=96 (local.get $o)))
    (f64.mul (local.get $dt) (f64.load offset=80 (local.get $o))))
  (call $b_mean (local.get $K) (local.get $fm) (local.get $tx) (local.get $ty) (local.get $tz))
  ;; 2. the water crosses by the mean speeds, and the mean pressure works on it
  (call $f_carry (local.get $D))
  (call $b_work (local.get $K) (local.get $D))
  ;; 3. the read
  (call $f_vel)
  (call $f_read)
  ;; 4. the pressure
  (call $b_press (local.get $K) (local.get $h)
    (f64.div (f64.add (local.get $fm) (f64.const 1)) (f64.mul (f64.const 2) (local.get $fm))))
  ;; 5. the push; the slip at the sound's tick; the heat, at most m eighths of what evens a pair; the guard
  (call $f_kick (local.get $D))
  (call $b_slip (local.get $dt) (local.get $m))
  (if (f64.gt (f64.load offset=120 (local.get $o)) (f64.const 0))
    (then
      (global.set $fCap (f64.mul (f64.const 0.125) (local.get $fm)))
      (call $f_cond (local.get $D))
      (global.set $fCap (f64.const 0.125))))
  (call $f_gpass)
  (global.set $fQ (i32.const 0))
  (f64.store offset=112 (local.get $o)
    (select (local.get $tmax) (f64.add (f64.load offset=112 (local.get $o)) (local.get $D)) (local.get $last)))
  (i64.store offset=192 (local.get $o) (i64.add (i64.load offset=192 (local.get $o)) (i64.const 1)))  ;; ticks
  (i64.store offset=0x3C0020 (local.get $w) (i64.add (i64.load offset=0x3C0020 (local.get $w)) (i64.const 1)))
  (i64.store offset=0x3C0028 (local.get $w)
    (i64.add (i64.load offset=0x3C0028 (local.get $w)) (i64.extend_i32_u (local.get $m))))
  ;; 6. the crossing and the looks, and 7. the next beat
  (local.set $dt (call $f_dt))
  (local.set $cross (call $b_cross (local.get $D) (local.get $fm) (local.get $dt)))
  (call $b_looks (f64.div (local.get $D) (local.get $h)))
  (if (i32.lt_u (i32.load offset=0x3C0004 (local.get $w)) (i32.const 2))
    (then
      (i32.store offset=0x3C0004 (local.get $w)
        (i32.add (i32.load offset=0x3C0004 (local.get $w)) (i32.const 1)))))
  (f64.store offset=0x3C0030 (local.get $w) (local.get $D))
  (call $b_pick (local.get $fm) (local.get $cross) (local.get $dt)))

;; ---------------------------------------------------------------------------------------------
;; the fold (B7)

;; $b_same(p, q, n) -> i32: 1 where the n bytes at p are the n bytes at q. The two spans overlap where rows are
;; compared with the rows under them.
(func $b_same (param $p i32) (param $q i32) (param $n i32) (result i32)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (local.get $n)))
  (block $d (loop $l
    (br_if $d (i32.lt_u (i32.sub (local.get $e) (local.get $p)) (i32.const 16)))
    (if (v128.any_true (v128.xor (v128.load align=1 (local.get $p)) (v128.load align=1 (local.get $q))))
      (then (return (i32.const 0))))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (local.set $q (i32.add (local.get $q) (i32.const 16)))
    (br $l)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
    (if (i32.ne (i32.load8_u (local.get $p)) (i32.load8_u (local.get $q))) (then (return (i32.const 0))))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (local.set $q (i32.add (local.get $q) (i32.const 1)))
    (br $l)))
  (i32.const 1))

;; $b_move(dst, src, n): copy n bytes, eight at a time and the rest one at a time, from the first up. Where the spans
;; overlap dst is under src by 8 at least, or n is under 8.
(func $b_move (param $dst i32) (param $src i32) (param $n i32)
  (local $e i32)
  (local.set $e (i32.add (local.get $src) (local.get $n)))
  (block $d (loop $l
    (br_if $d (i32.lt_u (i32.sub (local.get $e) (local.get $src)) (i32.const 8)))
    (i64.store align=1 (local.get $dst) (i64.load align=1 (local.get $src)))
    (local.set $src (i32.add (local.get $src) (i32.const 8)))
    (local.set $dst (i32.add (local.get $dst) (i32.const 8)))
    (br $l)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $src) (local.get $e)))
    (i32.store8 (local.get $dst) (i32.load8_u (local.get $src)))
    (local.set $src (i32.add (local.get $src) (i32.const 1)))
    (local.set $dst (i32.add (local.get $dst) (i32.const 1)))
    (br $l))))

;; $b_array(op, p, kind, w) -> i32: one kept array at p, entries of w bytes, for a composite (kind 0), an x face (1),
;; a y face (2) or a z face (3): (k sy + j) sx + i, sx, sy and sz the box's sides and one more along the kind's own.
;; op 0, 1: is it alike along x, along y? Each entry the one under it that way, to the bit; a face that stands across
;;   the direction holds 0. 1 where it is.
;; op 2, 3: its first slice along x, along y, packed to the front, on the box's sides as they stand before the fold.
;; op 4: the slice, on the sides as they stand, written over the box as laid, by the head's fold.
(func $b_array (param $op i32) (param $p i32) (param $kind i32) (param $w i32) (result i32)
  (local $sx i32) (local $sy i32) (local $sz i32) (local $row i32) (local $n i32) (local $i i32) (local $j i32)
  (local $k i32) (local $q i32) (local $d i32) (local $s i32) (local $fold i32) (local $X i32) (local $Y i32)
  (local.set $sx (i32.add (i32.load offset=12 (global.get $FW5)) (i32.eq (local.get $kind) (i32.const 1))))
  (local.set $sy (i32.add (i32.load offset=16 (global.get $FW5)) (i32.eq (local.get $kind) (i32.const 2))))
  (local.set $sz (i32.add (i32.load offset=20 (global.get $FW5)) (i32.eq (local.get $kind) (i32.const 3))))
  (local.set $row (i32.mul (local.get $sx) (local.get $w)))
  (if (i32.lt_u (local.get $op) (i32.const 4))
    (then
      ;; the faces across the direction: all 0, and 0 they stay
      (if (i32.eq (local.get $kind) (i32.add (i32.and (local.get $op) (i32.const 1)) (i32.const 1)))
        (then
          (if (i32.ge_u (local.get $op) (i32.const 2)) (then (return (i32.const 1))))
          (local.set $n (i32.add (local.get $p) (i32.mul (i32.mul (local.get $row) (local.get $sy)) (local.get $sz))))
          (block $zd (loop $zl
            (br_if $zd (i32.ge_u (local.get $p) (local.get $n)))
            (if (i64.ne (i64.load (local.get $p)) (i64.const 0)) (then (return (i32.const 0))))
            (local.set $p (i32.add (local.get $p) (i32.const 8)))
            (br $zl)))
          (return (i32.const 1))))
      (if (i32.and (local.get $op) (i32.const 1))
        (then
          ;; along y, a layer at a time
          (local.set $q (local.get $p))
          (loop $kl
            (if (i32.eq (local.get $op) (i32.const 1))
              (then
                (if (i32.eqz
                      (call $b_same (i32.add (local.get $p) (local.get $row)) (local.get $p)
                        (i32.mul (local.get $row) (i32.sub (local.get $sy) (i32.const 1)))))
                  (then (return (i32.const 0)))))
              (else
                (if (local.get $k) (then (call $b_move (local.get $q) (local.get $p) (local.get $row))))
                (local.set $q (i32.add (local.get $q) (local.get $row)))))
            (local.set $p (i32.add (local.get $p) (i32.mul (local.get $row) (local.get $sy))))
            (local.set $k (i32.add (local.get $k) (i32.const 1)))
            (br_if $kl (i32.lt_u (local.get $k) (local.get $sz))))
          (return (i32.const 1))))
      ;; along x, a row at a time
      (local.set $q (local.get $p))
      (local.set $n (i32.mul (local.get $sy) (local.get $sz)))
      (loop $rl
        (if (i32.eqz (local.get $op))
          (then
            (if (i32.eqz
                  (call $b_same (i32.add (local.get $p) (local.get $w)) (local.get $p)
                    (i32.sub (local.get $row) (local.get $w))))
              (then (return (i32.const 0)))))
          (else
            (if (local.get $k) (then (call $b_move (local.get $q) (local.get $p) (local.get $w))))
            (local.set $q (i32.add (local.get $q) (local.get $w)))))
        (local.set $p (i32.add (local.get $p) (local.get $row)))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br_if $rl (i32.lt_u (local.get $k) (local.get $n))))
      (return (i32.const 1))))
  ;; op 4: the slice goes aside, to the start of the scratch, and from there to every place it stands for
  (local.set $q (i32.add (global.get $BW5) (i32.const 0x118000)))
  (call $b_move (local.get $q) (local.get $p) (i32.mul (i32.mul (local.get $row) (local.get $sy)) (local.get $sz)))
  (local.set $fold (i32.load offset=0x3C000C (global.get $BW5)))
  (local.set $X (i32.add (i32.load offset=0x3C0014 (global.get $BW5)) (i32.eq (local.get $kind) (i32.const 1))))
  (local.set $Y (i32.add (i32.load offset=0x3C0018 (global.get $BW5)) (i32.eq (local.get $kind) (i32.const 2))))
  (if (i32.or
        (i32.and (i32.eq (local.get $kind) (i32.const 1)) (i32.and (local.get $fold) (i32.const 1)))
        (i32.and (i32.eq (local.get $kind) (i32.const 2)) (i32.shr_u (local.get $fold) (i32.const 1))))
    (then
      ;; the faces across a folded direction hold 0 in the whole box
      (call $m_zero (local.get $p)
        (i32.mul (i32.mul (i32.mul (local.get $X) (local.get $w)) (local.get $Y)) (local.get $sz)))
      (return (i32.const 1))))
  (local.set $d (local.get $p))
  (loop $kl
    (local.set $j (i32.const 0))
    (loop $jl
      (local.set $s
        (i32.add (local.get $q)
          (i32.mul
            (i32.add (i32.mul (local.get $k) (local.get $sy))
              (select (i32.const 0) (local.get $j) (i32.and (local.get $fold) (i32.const 2))))
            (local.get $row))))
      (if (i32.and (local.get $fold) (i32.const 1))
        (then
          (local.set $i (i32.const 0))
          (loop $il
            (call $b_move (local.get $d) (local.get $s) (local.get $w))
            (local.set $d (i32.add (local.get $d) (local.get $w)))
            (local.set $i (i32.add (local.get $i) (i32.const 1)))
            (br_if $il (i32.lt_u (local.get $i) (local.get $X)))))
        (else
          (call $b_move (local.get $d) (local.get $s) (local.get $row))
          (local.set $d (i32.add (local.get $d) (local.get $row)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br_if $jl (i32.lt_u (local.get $j) (local.get $Y))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $kl (i32.lt_u (local.get $k) (local.get $sz))))
  (i32.const 1))

;; $b_kept(op) -> i32: $b_array over every kept array: the flow's M and E, the faces' momenta and speeds, P to MH, the
;; hints ELV and ELP, ST, SET, ICE and LPH, and the beat's seven. 0 at the first that answers 0, else 1.
(func $b_kept (param $op i32) (result i32)
  (local $i i32) (local $kind i32)
  (loop $l
    ;; the flow's arrays by their place from M: 2 and 5 the x faces', 3 and 6 the y faces', 4 and 7 the z faces';
    ;; 8 to 23 are a pass's scratch
    (local.set $kind (i32.const 0))
    (if (i32.and (i32.ge_u (local.get $i) (i32.const 2)) (i32.lt_u (local.get $i) (i32.const 8)))
      (then
        (local.set $kind
          (i32.add (i32.rem_u (i32.sub (local.get $i) (i32.const 2)) (i32.const 3)) (i32.const 1)))))
    (if (i32.eqz
          (call $b_array (local.get $op) (i32.add (global.get $aM) (i32.mul (local.get $i) (i32.const 0x28000)))
            (local.get $kind) (i32.const 8)))
      (then (return (i32.const 0))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (if (i32.eq (local.get $i) (i32.const 8)) (then (local.set $i (i32.const 24))))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 46))))
  (local.set $i (i32.const 0))
  (loop $l
    (if (i32.eqz
          (call $b_array (local.get $op) (i32.add (global.get $BW5) (i32.mul (local.get $i) (i32.const 0x28000)))
            (i32.const 0) (i32.const 8)))
      (then (return (i32.const 0))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 7))))
  (if (i32.eqz (call $b_array (local.get $op) (global.get $aELV) (i32.const 0) (i32.const 4)))
    (then (return (i32.const 0))))
  (if (i32.eqz (call $b_array (local.get $op) (global.get $aELP) (i32.const 0) (i32.const 4)))
    (then (return (i32.const 0))))
  (if (i32.eqz (call $b_array (local.get $op) (global.get $aST) (i32.const 0) (i32.const 1)))
    (then (return (i32.const 0))))
  (if (i32.eqz (call $b_array (local.get $op) (global.get $aSET) (i32.const 0) (i32.const 1)))
    (then (return (i32.const 0))))
  (if (i32.eqz (call $b_array (local.get $op) (global.get $aICE) (i32.const 0) (i32.const 1)))
    (then (return (i32.const 0))))
  (call $b_array (local.get $op) (global.get $aLPH) (i32.const 0) (i32.const 1)))

;; $b_scratch(): the flow's scratch is 0 after its box changes its sides: a wall's faces of one shape stand where the
;; other had inner ones, and a pass reads a wall's amounts as 0. FMX to TH, KC to IZ, and ST0.
(func $b_scratch
  (call $m_zero (global.get $aFMX) (i32.const 0x280000))
  (call $m_zero (global.get $aKC) (i32.const 0x118000))
  (call $m_zero (global.get $aST0) (i32.const 0x5000)))

;; $b_slices() -> i32: how many slices the folded box stands for: fnx, fny, their product, or 1.
(func $b_slices (result i32)
  (local $fold i32)
  (local.set $fold (i32.load offset=0x3C000C (global.get $BW5)))
  (i32.mul
    (select (i32.load offset=0x3C0014 (global.get $BW5)) (i32.const 1) (i32.and (local.get $fold) (i32.const 1)))
    (select (i32.load offset=0x3C0018 (global.get $BW5)) (i32.const 1) (i32.and (local.get $fold) (i32.const 2)))))

;; $b_times(n): the sum of 128 bits, times n of 0 to 729: by the low word's two halves, and the high word.
(func $b_times (param $n i64)
  (local $a i64) (local $b i64)
  (local.set $a (i64.mul (i64.and (global.get $fLo) (i64.const 0xffffffff)) (local.get $n)))
  (local.set $b
    (i64.add (i64.mul (i64.shr_u (global.get $fLo) (i64.const 32)) (local.get $n))
      (i64.shr_u (local.get $a) (i64.const 32))))
  (global.set $fLo
    (i64.or (i64.shl (local.get $b) (i64.const 32)) (i64.and (local.get $a) (i64.const 0xffffffff))))
  (global.set $fHi
    (i64.add (i64.mul (global.get $fHi) (local.get $n)) (i64.shr_u (local.get $b) (i64.const 32)))))

;; $b_acc(i): the sum <- account i of the box as laid: held + S own, S the slices folded. The two walls across a
;; folded direction, their heat and their push, do not count that direction: accounts 7, 8, 17, 18 along x and 9, 10,
;; 19, 20 along y. With nothing folded held is 0 and S is 1.
(func $b_acc (param $i i32)
  (local $n i32) (local $a i32)
  (local.set $n (call $b_slices))
  ;; the pair of walls the account is of: 0 along x, 1 along y
  (local.set $a (i32.const 2))
  (if (i32.lt_u (i32.sub (local.get $i) (i32.const 7)) (i32.const 4))
    (then (local.set $a (i32.shr_u (i32.sub (local.get $i) (i32.const 7)) (i32.const 1)))))
  (if (i32.lt_u (i32.sub (local.get $i) (i32.const 17)) (i32.const 4))
    (then (local.set $a (i32.shr_u (i32.sub (local.get $i) (i32.const 17)) (i32.const 1)))))
  (if (i32.and (i32.load offset=0x3C000C (global.get $BW5)) (i32.shl (i32.const 1) (local.get $a)))
    (then
      (local.set $n
        (i32.div_u (local.get $n)
          (i32.load offset=0x3C0014 (i32.add (global.get $BW5) (i32.shl (local.get $a) (i32.const 2))))))))
  (local.set $a (i32.shl (local.get $i) (i32.const 4)))
  (global.set $fLo (i64.load offset=520 (i32.add (global.get $FW5) (local.get $a))))
  (global.set $fHi (i64.load offset=528 (i32.add (global.get $FW5) (local.get $a))))
  (call $b_times (i64.extend_i32_u (local.get $n)))
  (call $f_a128 (i32.add (i32.add (global.get $BW5) (i32.const 0x3C0200)) (local.get $a))))

;; $b_count(i) -> i64: count i of the box as laid: ticks its own; off, guards, isoFail and bad held + S own.
(func $b_count (param $i i32) (result i64)
  (local $p i32)
  (local.set $p (i32.shl (local.get $i) (i32.const 3)))
  (if (i32.eqz (local.get $i)) (then (return (i64.load offset=192 (global.get $FW5)))))
  (i64.add (i64.load offset=0x3C0460 (i32.add (global.get $BW5) (local.get $p)))
    (i64.mul (i64.extend_i32_u (call $b_slices))
      (i64.load offset=192 (i32.add (global.get $FW5) (local.get $p))))))

;; $b_totals(): the flow's 33 accounts and five bases become the box's as laid: held + S own, and the held bases.
(func $b_totals
  (local $i i32) (local $p i32)
  (loop $l
    (call $b_acc (local.get $i))
    (local.set $p (i32.add (global.get $FW5) (i32.shl (local.get $i) (i32.const 4))))
    (i64.store offset=520 (local.get $p) (global.get $fLo))
    (i64.store offset=528 (local.get $p) (global.get $fHi))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 33))))
  (call $m_copy (i32.add (global.get $FW5) (i32.const 1048)) (i32.add (global.get $BW5) (i32.const 0x3C0410))
    (i32.const 80)))

;; $b_book(i): the sum <- ledger i of the box as laid. Folded, the flow's accounts and bases become the box's for the
;; one reading of $f_ledger, which takes the slice's own stores once; the other S - 1 slices' stores are added; and
;; the slice's accounts and bases go back.
(func $b_book (param $i i32)
  (local $lo i64) (local $hi i64)
  (if (i32.eqz (i32.load offset=0x3C000C (global.get $BW5)))
    (then
      (call $f_ledger (local.get $i))
      (return)))
  (call $m_copy (i32.add (global.get $BW5) (i32.const 0x3C8000)) (i32.add (global.get $FW5) (i32.const 520))
    (i32.const 608))
  (call $b_totals)
  (call $f_ledger (local.get $i))
  (local.set $lo (global.get $fLo))
  (local.set $hi (global.get $fHi))
  (call $f_sums (local.get $i))
  (call $b_times (i64.extend_i32_u (i32.sub (call $b_slices) (i32.const 1))))
  (local.set $lo (i64.add (local.get $lo) (global.get $fLo)))
  (local.set $hi
    (i64.add (i64.add (local.get $hi) (global.get $fHi))
      (i64.extend_i32_u (i64.lt_u (local.get $lo) (global.get $fLo)))))
  (global.set $fLo (local.get $lo))
  (global.set $fHi (local.get $hi))
  (call $m_copy (i32.add (global.get $FW5) (i32.const 520)) (i32.add (global.get $BW5) (i32.const 0x3C8000))
    (i32.const 608)))

;; $b_try(d): fold along x (d = 0) or y (d = 1) where the box is alike that way (B7): it holds over one composite,
;; both its walls are free, its push is 0, and every kept array is its lower neighbour's to the bit. The accounts and
;; the counts, as the calls tell them, go to held, the bases where nothing was folded; the first slice is packed; the
;; side becomes 1; the scratch, the accounts and the counts start from 0, and the bases from the slice's own sums.
(func $b_try (param $d i32)
  (local $o i32) (local $h i32) (local $i i32) (local $p i32)
  (local.set $o (global.get $FW5))
  (local.set $h (global.get $BW5))
  (local.set $p (i32.add (local.get $o) (i32.shl (local.get $d) (i32.const 3))))
  (if (i32.lt_u (i32.load offset=12 (i32.add (local.get $o) (i32.shl (local.get $d) (i32.const 2)))) (i32.const 2))
    (then (return)))
  (if (i64.ne (i64.load offset=232 (local.get $p)) (i64.const 0)) (then (return)))  ;; the two walls' faceKind
  (if (f64.ne (f64.load offset=88 (local.get $p)) (f64.const 0)) (then (return)))  ;; gx or gy
  (if (i32.eqz (call $b_kept (local.get $d))) (then (return)))
  ;; what the box has told so far
  (if (i32.eqz (i32.load offset=0x3C000C (local.get $h)))
    (then
      (call $m_copy (i32.add (local.get $h) (i32.const 0x3C0410)) (i32.add (local.get $o) (i32.const 1048))
        (i32.const 80))))
  (local.set $i (i32.const 1))
  (loop $l
    (i64.store offset=0x3C0460 (i32.add (local.get $h) (i32.shl (local.get $i) (i32.const 3)))
      (call $b_count (local.get $i)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 5))))
  (call $b_totals)
  (call $m_copy (i32.add (local.get $h) (i32.const 0x3C0200)) (i32.add (local.get $o) (i32.const 520))
    (i32.const 528))
  (call $m_zero (i32.add (local.get $o) (i32.const 520)) (i32.const 528))
  (call $m_zero (i32.add (local.get $o) (i32.const 200)) (i32.const 32))  ;; off, guards, isoFail, bad
  ;; the slice
  (drop (call $b_kept (i32.add (local.get $d) (i32.const 2))))
  (i32.store offset=12 (i32.add (local.get $o) (i32.shl (local.get $d) (i32.const 2))) (i32.const 1))
  (i32.store offset=0x3C000C (local.get $h)
    (i32.or (i32.load offset=0x3C000C (local.get $h)) (i32.shl (i32.const 1) (local.get $d))))
  (call $b_sides)
  (call $b_scratch)
  (local.set $i (i32.const 0))
  (loop $l
    (call $f_sums (local.get $i))
    (local.set $p (i32.add (local.get $o) (i32.shl (local.get $i) (i32.const 4))))
    (i64.store offset=1048 (local.get $p) (global.get $fLo))
    (i64.store offset=1056 (local.get $p) (global.get $fHi))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 5)))))

;; $b_sides(): SZ and NC follow nx, ny and nz.
(func $b_sides
  (local $o i32)
  (local.set $o (global.get $FW5))
  (i32.store offset=28 (local.get $o)
    (i32.mul (i32.load offset=12 (local.get $o)) (i32.load offset=16 (local.get $o))))
  (i32.store offset=24 (local.get $o)
    (i32.mul (i32.load offset=28 (local.get $o)) (i32.load offset=20 (local.get $o)))))

;; $b_break(d): open the box where it is folded along a direction of d, bit 0 x and bit 1 y: the slice goes to every
;; place it stands for, the accounts, the counts and the bases become the whole box's, held <- 0, fold <- 0, ask <- 1.
(func $b_break (param $d i32)
  (local $o i32) (local $h i32) (local $i i32)
  (local.set $o (global.get $FW5))
  (local.set $h (global.get $BW5))
  (if (i32.eqz (i32.and (i32.load offset=0x3C000C (local.get $h)) (local.get $d))) (then (return)))
  (local.set $i (i32.const 1))
  (loop $l
    (i64.store offset=192 (i32.add (local.get $o) (i32.shl (local.get $i) (i32.const 3)))
      (call $b_count (local.get $i)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 5))))
  (call $b_totals)
  (drop (call $b_kept (i32.const 4)))
  (i32.store offset=12 (local.get $o) (i32.load offset=0x3C0014 (local.get $h)))
  (i32.store offset=16 (local.get $o) (i32.load offset=0x3C0018 (local.get $h)))
  (call $b_sides)
  (call $b_scratch)
  (call $m_zero (i32.add (local.get $h) (i32.const 0x3C0200)) (i32.const 648))
  (i32.store offset=0x3C000C (local.get $h) (i32.const 0))
  (call $b_ask))

;; ---------------------------------------------------------------------------------------------
;; the calls (B8)

;; f_fold() -> i32 (export): try y, then x, ask <- 0, and give fold (referee `Cells::f_fold`). 4 with no box laid.
(func $b_fold (export "f_fold") (result i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (call $b_try (i32.const 1))
  (call $b_try (i32.const 0))
  (i32.store offset=0x3C0010 (global.get $BW5) (i32.const 0))
  (i32.load offset=0x3C000C (global.get $BW5)))

;; f_open() -> i32 (export): the box as it was laid (referee `Cells::f_open`). 4 with no box laid. Returns 0.
(func $b_open (export "f_open") (result i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (call $b_break (i32.const 3))
  (i32.const 0))

;; f_beats(n, m, tmax) -> i32 (export): up to n beats while the time is under tmax, of m ticks, or of mnext where m is
;; 0 (referee `Cells::f_beats`). 4 with no box laid; 3 for an n under 0 or an m outside 0 to 8; 2 for a tmax that is a
;; NaN. A fold is tried first where one is asked for. Returns the beats made.
(func $b_beats (export "f_beats") (param $n i32) (param $m i32) (param $tmax f64) (result i32)
  (local $i i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.or (i32.lt_s (local.get $n) (i32.const 0)) (i32.gt_u (local.get $m) (i32.const 8)))
    (then (return (call $f_refuse (i32.const 3)))))
  (if (f64.ne (local.get $tmax) (local.get $tmax))
    (then (return (call $f_refuse (i32.const 2)))))
  (if (i32.load offset=0x3C0010 (global.get $BW5)) (then (drop (call $b_fold))))
  (block $d (loop $l
    (br_if $d (i32.ge_s (local.get $i) (local.get $n)))
    (br_if $d (i32.eqz (f64.lt (f64.load offset=112 (global.get $FW5)) (local.get $tmax))))
    (call $b_beat
      (select (local.get $m) (i32.load offset=0x3C0000 (global.get $BW5)) (local.get $m)) (local.get $tmax))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (local.get $i))

;; f_acuity(dT, dR, dP) -> i32 (export): the reader's three bars: kelvins, a share of the density, a share of the
;; pressure's span (referee `Cells::f_acuity`). 6 unless each is over 0.0 and under 1.0e6, a NaN failing each test. It
;; asks for no box and stands through f_begin. The looks begin again, and the next beat is of one tick. Returns 0.
(func $b_acuity (export "f_acuity") (param $dT f64) (param $dR f64) (param $dP f64) (result i32)
  (local $h i32)
  (if (i32.eqz
        (i32.and (call $f_law_ok (local.get $dT))
          (i32.and (call $f_law_ok (local.get $dR)) (call $f_law_ok (local.get $dP)))))
    (then (return (call $f_refuse (i32.const 6)))))
  (local.set $h (global.get $BW5))
  (f64.store offset=0x3C0048 (local.get $h) (local.get $dT))
  (f64.store offset=0x3C0050 (local.get $h) (local.get $dR))
  (f64.store offset=0x3C0058 (local.get $h) (local.get $dP))
  (call $b_unseen)
  (i32.store offset=0x3C0000 (local.get $h) (i32.const 1))
  (i32.const 0))

;; f_next() -> f64 (export): the time the next beat takes, mnext f_dt(), s; 0.0 with no box (referee `Cells::f_next`).
(func $b_next (export "f_next") (result f64)
  (f64.mul (f64.convert_i32_s (i32.load offset=0x3C0000 (global.get $BW5))) (call $f_dt)))

;; f_cell(i) -> f64 (export): the head's words: 0 mnext, 1 look, 2 who, 3 fold, 4 beats, 5 sticks, 6 cour, 7 aT, 8 aR,
;; 9 aP; 0.0 out of range (referee `Cells::f_cell`).
(func $b_cell (export "f_cell") (param $i i32) (result f64)
  (local $h i32)
  (local.set $h (global.get $BW5))
  (if (i32.eqz (local.get $i)) (then (return (f64.convert_i32_s (i32.load offset=0x3C0000 (local.get $h))))))
  (if (i32.eq (local.get $i) (i32.const 1)) (then (return (f64.load offset=0x3C0038 (local.get $h)))))
  (if (i32.eq (local.get $i) (i32.const 2))
    (then (return (f64.convert_i32_s (i32.load offset=0x3C0008 (local.get $h))))))
  (if (i32.eq (local.get $i) (i32.const 3))
    (then (return (f64.convert_i32_s (i32.load offset=0x3C000C (local.get $h))))))
  (if (i32.eq (local.get $i) (i32.const 4))
    (then (return (f64.convert_i64_s (i64.load offset=0x3C0020 (local.get $h))))))
  (if (i32.eq (local.get $i) (i32.const 5))
    (then (return (f64.convert_i64_s (i64.load offset=0x3C0028 (local.get $h))))))
  (if (i32.lt_u (i32.sub (local.get $i) (i32.const 6)) (i32.const 4))
    ;; cour and the three bars stand one after another
    (then
      (return
        (f64.load offset=0x3C0040
          (i32.add (local.get $h) (i32.shl (i32.sub (local.get $i) (i32.const 6)) (i32.const 3)))))))
  (f64.const 0))

;; f_at(i, j, k) -> i32 (export): the place in the arrays of composite (i, j, k) of the box as laid; -1 out of range
;; or with no box (referee `Cells::f_at`). A folded direction's places are all the first slice's.
(func $b_at (export "f_at") (param $i i32) (param $j i32) (param $k i32) (result i32)
  (local $h i32) (local $o i32)
  (local.set $h (global.get $BW5))
  (local.set $o (global.get $FW5))
  (if (i32.or
        (i32.or (i32.ne (i32.load (local.get $o)) (i32.const 1))
          (i32.ge_u (local.get $i) (i32.load offset=0x3C0014 (local.get $h))))
        (i32.or (i32.ge_u (local.get $j) (i32.load offset=0x3C0018 (local.get $h)))
          (i32.ge_u (local.get $k) (i32.load offset=20 (local.get $o)))))
    (then (return (i32.const -1))))
  (if (i32.and (i32.load offset=0x3C000C (local.get $h)) (i32.const 1)) (then (local.set $i (i32.const 0))))
  (if (i32.and (i32.load offset=0x3C000C (local.get $h)) (i32.const 2)) (then (local.set $j (i32.const 0))))
  (i32.add
    (i32.mul
      (i32.add (i32.mul (local.get $k) (i32.load offset=16 (local.get $o))) (local.get $j))
      (i32.load offset=12 (local.get $o)))
    (local.get $i)))
