;; 9f_flow5.wat -- the flow: mass, energy and momentum moved between composites as whole numbers
;; (engine/kernel/briefs/FLOW.md, brief 4), its six numbers of water handed to it (briefs/SHEET.md, B3), its
;; passes lent to the beat of 9h_beat5.wat (briefs/CELLS.md, brief 24, B2 and B7), and the medium let into a full
;; composite that is open to it and lies far under its push (briefs/OPEN.md, brief 49, O1).
;; THE FORK. This is src_s5h/9f_flow5.wat, whose bytes stand, with two clauses more in the read and no other change:
;;   A full composite that is open and under the medium's push shares its room where its water, at that push, takes
;;   under nine tenths of it, or under all of it where the surface's own top is over it. Here the window is all of
;;   the room as well where the composite's own push lies far under the medium's: by more than LACK, ten atmospheres,
;;   and a fiftieth of the medium's push.
;;   Where no read answers, a composite keeps its state and its push. Here one that was not full takes the medium's
;;   push, which a call can have moved since its last read. By the rule its water stands under that push.
;; In a medium of ten atmospheres and under no composite can lack that much, and where every read answers the second
;; clause does nothing: this text then gives S5h's bits. A composite whose own read gives no state has no push to
;; compare, and it keeps the older window.
;; S5h's text is a fork of src_s5v/9f_flow5.wat, and what it changed there stands here:
;;   1. f_begin has $b_clear lay the beat's pages: they are 0 but for the acuity, a fold is to be tried, and the
;;      first beat takes one tick.
;;   2. The read stores the square of the sound's speed, as it uses it, in the beat's array C2.
;;   3. The eighth in the cap of a pair and of a touch is the global $fCap. It is 0.125 outside a beat.
;;   4. A tick of f_tick, f_ticks or f_settle has $b_ended begin the looks again and the slow pressure with them.
;;   5. The calls that a folded box asks for (B7): f_acc, f_book and f_count give the whole box's reading by $b_acc,
;;      $b_book and $b_count; f_digest opens the box first; f_face holding a wall across a folded direction, f_push
;;      along one, and f_pool open it first; f_face, f_push, f_pool and f_settle have $b_ask ask for a new fold.
;; While no beat is made and no box is folded S5h's text gives S5v's bits. The words of the beat are listed at the
;; head of 9h_beat5.wat. The six numbers of water are read as S5v reads them: they stand on the page of
;; 9v_book5.wat, at $VW5 + 64, f_law lays them, and f_begin refuses a box before it with code 7.
;; Hand-written. The module is kernel_s6c.wasm (build_s6c.sh). No function of the other fragments is changed. The
;; beat calls the passes here, and this text calls the beat's helpers named above, the reader of the phases ($p_vu,
;; $p_ph, $p_c2, $p_tp, $p_lens, and its helpers $p_fin, $p_clamp, $p_el) and three helpers of 99_water5.wat,
;; $m_zero, $m_copy and $m_fnv_on. It writes no byte below $FW5 but through the reader's calls, and no byte past its
;; own pages but by f_law, by the read's C2 and through the beat's helpers.
;;
;; THE BOX is nx by ny by nz composites, each at most 27. Composite c = (k ny + j) nx + i, i along x, j along y,
;; k up; SZ = nx ny, NC = SZ nz, r = k ny + j. Its x faces are c + r and c + r + 1, its y faces c + k nx and
;; c + k nx + nx, its z faces c and c + SZ. A face with i, j or k of at least 1 is inner: it stands between the
;; composite below it (c - 1, c - nx, c - SZ) and c above. A face at a wall holds 0 in every array, always.
;;
;; THE STORES are integers: M a composite's mass, 2^-40 kg/m3 a unit; E its energy, 2^-18 J/m3; PX, PY, PZ a
;; face's momentum, 2^-30 kg/m2/s. Every change moves one integer from a place to another or books it to one
;; of 33 accounts of 128 bits, so five ledgers read 0 after every call (f_book). A composite's state is read
;; from its volume and its energy on the sheet: 0 empty, 1 shared with the medium, 2 full.
;;
;; A TICK (B10): the velocities; the transport; the velocities; the read; the kick; the exchange; conduction
;; where the clock of heat is over 0; the guards.
;;
;; LAYERS AT REST (B10a): a layer is still when its composites hold no mass and no energy and are empty as a
;; read left them, and its faces hold no momentum and no velocity. A layer with two still layers on each side
;; is at rest for the tick: every pass leaves it at its loop's head ($fQ), and does for it only what the pass
;; would have done: P and PL follow the medium's pressure (the read), and the walls take its composites'
;; impulses (the kick). The bits are the ones a tick over every layer gives.
;;
;; ARITHMETIC (section 4 of the brief): brief 3's doubles, one IEEE operation at a time, an expression
;; evaluated as written. An integer in a floating expression is converted first, each on its own. Integer sums
;; are of 64 bits and wrap. N(x) is $f_n: the nearest integer where abs(x) < 2^62, else 0 and bad + 1.
;;
;; A LOOP here takes a composite and its three lower faces together: every pass visits composites in the
;; order of the index, and an inner face with the composite above it. The byte offsets a loop carries:
;;   c8 = 8 c;  fx = 8 (c + r), the composite's lower x face;  fy = 8 (c + k nx), its lower y face.
;; fx gains 8 more at the end of a row and fy gains 8 nx at the end of a layer.
;;
;; $FW5, the flow's words (B2); every byte not named is 0:
;;      0 fl5, 4 frefusals, 8 fwhy, 12 nx, 16 ny, 20 nz, 24 NC, 28 SZ, 32 lid, 36 hold, 40 hasRet, 44 offc    i32
;;     48 dx, 56 dy, 64 dz, 72 pamb, 80 g, 88 gx, 96 gy, 104 kk                                              f64
;;    112 time, 120 heat, 128 damp, 136 guardHot, 144 guardCold, 152 hRet, 160 sig, 168 c2max, 176 pmax       f64
;;    184 QV, 192 ticks, 200 off, 208 guards, 216 isoFail, 224 bad                                           i64
;;    232 + 4 s faceKind i32, 256 + 8 s faceT f64, s = 0 to 5: the walls x-, x+, y-, y+, the floor, the top
;;    304 + 8 k: GZ[k] f64, k = 0 to 26
;;    520 + 16 a: account a, the low word then the high:
;;        0 outM, 1 lostM, 2 lidM, 3 flow, 4 ext, 5 vdp, 6 guard, 7 to 12 face[0..5], 13 lid, 14 outE, 15 lostE,
;;        16 dampE, 17 to 22 pw[0..5], 23 to 25 aw[0..2], 26 to 28 gp[0..2], 29 to 31 tp[0..2], 32 dp
;;   1048 + 16 i: base i, the mass's, the energy's and the three momenta's
;;   1128 + 8 k cm[k] i64, 1344 + 8 k ce[k] i64, 1560 + k cs[k] a byte: the pool's column
;; The reader's words used here, at $PH5: 0 ph5, 24 tph, 152 + 8 i OUT[i] (160 p, 168 v, 192 to 208 the shares,
;; 216 to 232 the volumes, 240 to 256 the energies).

;; a sum of 128 bits in the making (f_book, the pool's bases): the low word and the high. No reading shows them.
(global $fLo (mut i64) (i64.const 0))
(global $fHi (mut i64) (i64.const 0))
;; the layers at rest in the tick that is running (B10a), bit k for layer k; 0 outside a tick. No reading shows it.
(global $fQ (mut i32) (i32.const 0))
;; the share of what evens a pair that conduction gives at most: 0.125 in a tick, and 0.125 m in a beat of m ticks,
;; which sets it back. No reading shows it.
(global $fCap (mut f64) (f64.const 0.125))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $f_refuse(code) -> i32: a refusal (B12): frefusals + 1, fwhy <- code, and -2. Nothing else changes.
(func $f_refuse (param $code i32) (result i32)
  (i32.store offset=4 (global.get $FW5)
    (i32.add (i32.load offset=4 (global.get $FW5)) (i32.const 1)))  ;; frefusals
  (i32.store offset=8 (global.get $FW5) (local.get $code))  ;; fwhy
  (i32.const -2))

;; $f_n(x) -> i64: N(x). The nearest integer, ties to even, where abs(x) < 2^62; else 0, and bad + 1.
;; Where abs(x) < 2^51 one addition gives it: x + 1.5 2^52 lies in [2^52, 2^53], where a double's last place is
;; 1, so the sum is rounded to the nearest integer, ties to even, and its bits are those of 1.5 2^52,
;; 0x4338000000000000, plus that integer. The same integer as the two operations below give, for every such x.
(func $f_n (param $x f64) (result i64)
  (if (result i64) (f64.lt (f64.abs (local.get $x)) (f64.const 0x1p51))
    (then
      (i64.sub (i64.reinterpret_f64 (f64.add (local.get $x) (f64.const 0x1.8p52)))
        (i64.const 0x4338000000000000)))
    (else
      (if (result i64) (f64.lt (f64.abs (local.get $x)) (f64.const 4611686018427387904))
        (then (i64.trunc_f64_s (f64.nearest (local.get $x))))
        (else
          (i64.store offset=224 (global.get $FW5)
            (i64.add (i64.load offset=224 (global.get $FW5)) (i64.const 1)))  ;; bad
          (i64.const 0))))))

;; $f_add(a, x): account a += x, the 64-bit x with its sign: lo <- lo + x; hi <- hi + (x >>s 63) + (lo <u x),
;; the comparison after the sum.
(func $f_add (param $a i32) (param $x i64)
  (local $p i32) (local $lo i64)
  (local.set $p (i32.add (global.get $FW5) (i32.shl (local.get $a) (i32.const 4))))
  (local.set $lo (i64.add (i64.load offset=520 (local.get $p)) (local.get $x)))
  (i64.store offset=520 (local.get $p) (local.get $lo))
  (i64.store offset=528 (local.get $p)
    (i64.add
      (i64.add (i64.load offset=528 (local.get $p)) (i64.shr_s (local.get $x) (i64.const 63)))
      (i64.extend_i32_u (i64.lt_u (local.get $lo) (local.get $x))))))

;; $f_addn(a, x, n): account a += x, n times over.
(func $f_addn (param $a i32) (param $x i64) (param $n i32)
  (block $d (loop $l
    (br_if $d (i32.eqz (local.get $n)))
    (call $f_add (local.get $a) (local.get $x))
    (local.set $n (i32.sub (local.get $n) (i32.const 1)))
    (br $l))))

;; $f_wd(c) -> f64: the share of composite c's mass that rides its lower z face: 0.5 where it is full, else 1.0.
(func $f_wd (param $c i32) (result f64)
  (select (f64.const 0.5) (f64.const 1)
    (i32.eq (i32.load8_u (i32.add (global.get $aST) (local.get $c))) (i32.const 2))))

;; ---------------------------------------------------------------------------------------------
;; the box (B3) and the lid's return (B11)

;; $f_lidret: hasRet <- 0, hRet <- 0.0; where the lens at the medium's pressure answers, hasRet <- 1 and
;; hRet <- OUT[12] + pamb OUT[9], the dense phase's enthalpy where it stands with its steam.
(func $f_lidret
  (local $o i32) (local $pamb f64)
  (local.set $o (global.get $FW5))
  (local.set $pamb (f64.load offset=72 (local.get $o)))
  (i32.store offset=40 (local.get $o) (i32.const 0))  ;; hasRet
  (f64.store offset=152 (local.get $o) (f64.const 0))  ;; hRet
  (if (i32.ge_s (call $p_lens (local.get $pamb) (i32.const 0)) (i32.const 0))
    (then
      (i32.store offset=40 (local.get $o) (i32.const 1))
      (f64.store offset=152 (local.get $o)
        (f64.add (f64.load offset=248 (global.get $PH5))  ;; OUT[12]
          (f64.mul (local.get $pamb) (f64.load offset=224 (global.get $PH5))))))))  ;; OUT[9]

;; f_law(kIce, kLiq, kVap, cIce, cLiq, cVap) -> i32 (export): hand the flow its six numbers of water (SHEET.md B3;
;; referee `Flow::f_law`). The three conductivities, W/m/K, then the three heats, J/kg/K. Refused with code 6 unless
;; each is over 0.0 and under 1.0e6, each test written so that a NaN fails it; a refused call leaves the six as they
;; stood. No sheet and no box is asked for, and a box that is laid stays. Returns 0.
;; Writes $VW5's words 0 and 64 to 111, which $f_cond and $f_gpass read at every tick and no call of the flow clears.
(func $f_law (export "f_law")
  (param $kIce f64) (param $kLiq f64) (param $kVap f64) (param $cIce f64) (param $cLiq f64) (param $cVap f64)
  (result i32)
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and (call $f_law_ok (local.get $kIce)) (call $f_law_ok (local.get $kLiq)))
            (i32.and (call $f_law_ok (local.get $kVap)) (call $f_law_ok (local.get $cIce))))
          (i32.and (call $f_law_ok (local.get $cLiq)) (call $f_law_ok (local.get $cVap)))))
    (then (return (call $f_refuse (i32.const 6)))))
  (f64.store offset=64 (global.get $VW5) (local.get $kIce))
  (f64.store offset=72 (global.get $VW5) (local.get $kLiq))
  (f64.store offset=80 (global.get $VW5) (local.get $kVap))
  (f64.store offset=88 (global.get $VW5) (local.get $cIce))
  (f64.store offset=96 (global.get $VW5) (local.get $cLiq))
  (f64.store offset=104 (global.get $VW5) (local.get $cVap))
  (i32.store (global.get $VW5) (i32.const 1))  ;; handed
  (i32.const 0))

;; $f_law_ok(x) -> i32: 1 where x is over 0.0 and under 1.0e6; 0 for every other x, a NaN with them.
(func $f_law_ok (param $x f64) (result i32)
  (i32.and (f64.gt (local.get $x) (f64.const 0)) (f64.lt (local.get $x) (f64.const 1.0e6))))

;; f_begin(nx, ny, nz, dx, dy, dz, pamb, g) -> i32: lay a box. Refused by the first that applies: 1 unless a
;; sheet is booted; 7 unless f_law has handed the six numbers; 3 unless each of nx, ny, nz is from 1 to 27; 2
;; unless dx, dy, dz and pamb are finite and over 0 and g is finite and at least 0. Then every byte of the flow's
;; but frefusals and fwhy is 0, and the words are set; the beat's pages are laid. Returns 0.
(func $f_begin (export "f_begin")
  (param $nx i32) (param $ny i32) (param $nz i32)
  (param $dx f64) (param $dy f64) (param $dz f64) (param $pamb f64) (param $g f64) (result i32)
  (local $o i32) (local $r0 i32) (local $r1 i32) (local $nc i32) (local $k i32)
  (local.set $o (global.get $FW5))
  (if (i32.ne (i32.load (global.get $PH5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 1)))))
  (if (i32.eqz (i32.load (global.get $VW5)))  ;; handed
    (then (return (call $f_refuse (i32.const 7)))))
  (if (i32.or
        (i32.or (i32.gt_u (i32.sub (local.get $nx) (i32.const 1)) (i32.const 26))
          (i32.gt_u (i32.sub (local.get $ny) (i32.const 1)) (i32.const 26)))
        (i32.gt_u (i32.sub (local.get $nz) (i32.const 1)) (i32.const 26)))
    (then (return (call $f_refuse (i32.const 3)))))
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and
              (i32.and (call $p_fin (local.get $dx)) (f64.gt (local.get $dx) (f64.const 0)))
              (i32.and (call $p_fin (local.get $dy)) (f64.gt (local.get $dy) (f64.const 0))))
            (i32.and
              (i32.and (call $p_fin (local.get $dz)) (f64.gt (local.get $dz) (f64.const 0)))
              (i32.and (call $p_fin (local.get $pamb)) (f64.gt (local.get $pamb) (f64.const 0)))))
          (i32.and (call $p_fin (local.get $g)) (f64.ge (local.get $g) (f64.const 0)))))
    (then (return (call $f_refuse (i32.const 2)))))
  ;; every byte from $FW5 to the end of the flow's pages, 0x8A0000 of them, but frefusals and fwhy
  (local.set $r0 (i32.load offset=4 (local.get $o)))
  (local.set $r1 (i32.load offset=8 (local.get $o)))
  (call $m_zero (local.get $o) (i32.const 0x8A0000))
  (i32.store offset=4 (local.get $o) (local.get $r0))
  (i32.store offset=8 (local.get $o) (local.get $r1))
  (i32.store (local.get $o) (i32.const 1))  ;; fl5
  (i32.store offset=12 (local.get $o) (local.get $nx))
  (i32.store offset=16 (local.get $o) (local.get $ny))
  (i32.store offset=20 (local.get $o) (local.get $nz))
  (local.set $nc (i32.mul (i32.mul (local.get $nx) (local.get $ny)) (local.get $nz)))
  (i32.store offset=24 (local.get $o) (local.get $nc))  ;; NC
  (i32.store offset=28 (local.get $o) (i32.mul (local.get $nx) (local.get $ny)))  ;; SZ
  (f64.store offset=48 (local.get $o) (local.get $dx))
  (f64.store offset=56 (local.get $o) (local.get $dy))
  (f64.store offset=64 (local.get $o) (local.get $dz))
  (f64.store offset=72 (local.get $o) (local.get $pamb))
  (f64.store offset=80 (local.get $o) (local.get $g))
  ;; kk = sqrt(1.0/(dx dx) + 1.0/(dy dy) + 1.0/(dz dz))
  (f64.store offset=104 (local.get $o)
    (f64.sqrt
      (f64.add
        (f64.add
          (f64.div (f64.const 1) (f64.mul (local.get $dx) (local.get $dx)))
          (f64.div (f64.const 1) (f64.mul (local.get $dy) (local.get $dy))))
        (f64.div (f64.const 1) (f64.mul (local.get $dz) (local.get $dz))))))
  ;; GZ[k] = g dz (k + 0.5)
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (f64.store offset=304 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3)))
      (f64.mul (f64.mul (local.get $g) (local.get $dz))
        (f64.add (f64.convert_i32_s (local.get $k)) (f64.const 0.5))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))
  (i64.store offset=184 (local.get $o) (call $f_n (f64.mul (local.get $pamb) (f64.const 262144))))  ;; QV
  (i32.store offset=32 (local.get $o) (i32.const 1))  ;; lid
  (i32.store offset=44 (local.get $o) (i32.const -1))  ;; offc
  ;; no composite of the box has a hint or a light phase
  (local.set $k (i32.const 0))
  (block $cd (loop $cl
    (br_if $cd (i32.ge_u (local.get $k) (local.get $nc)))
    (i32.store (i32.add (global.get $aELV) (i32.shl (local.get $k) (i32.const 2))) (i32.const -1))
    (i32.store (i32.add (global.get $aELP) (i32.shl (local.get $k) (i32.const 2))) (i32.const -1))
    (i32.store8 (i32.add (global.get $aLPH) (local.get $k)) (i32.const 255))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $cl)))
  (call $f_lidret)
  (call $b_clear)
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; the velocities (B4)

;; $f_vel: every inner face's velocity from its momentum and the mass that rides it: U <- P/m 1024.0 where
;; m > MMIN; else U <- 0.0, the face's momentum goes to tp and the face holds none. A level face carries half
;; of each of its two composites; a z face carries the upper share of the one below and the lower share of the
;; one above.
(func $f_vel
  (local $nx i32) (local $ny i32) (local $nz i32) (local $sz i32) (local $nx8 i32) (local $sz8 i32)
  (local $i i32) (local $j i32) (local $k i32)
  (local $c i32) (local $c8 i32) (local $fx i32) (local $fy i32) (local $p i32)
  (local $m f64) (local $mc f64)
  (local.set $nx (i32.load offset=12 (global.get $FW5)))
  (local.set $ny (i32.load offset=16 (global.get $FW5)))
  (local.set $nz (i32.load offset=20 (global.get $FW5)))
  (local.set $sz (i32.load offset=28 (global.get $FW5)))
  (local.set $nx8 (i32.shl (local.get $nx) (i32.const 3)))
  (local.set $sz8 (i32.shl (local.get $sz) (i32.const 3)))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then
        ;; a layer at rest: its faces hold no momentum and no velocity, and the pass leaves them so
        (local.set $c (i32.add (local.get $c) (local.get $sz)))
        (local.set $c8 (i32.add (local.get $c8) (local.get $sz8)))
        (local.set $fx
          (i32.add (local.get $fx) (i32.add (local.get $sz8) (i32.shl (local.get $ny) (i32.const 3)))))
        (local.set $fy (i32.add (local.get $fy) (i32.add (local.get $sz8) (local.get $nx8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
    (local.set $j (i32.const 0))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $i (i32.const 0))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $i) (local.get $nx)))
        (local.set $mc (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $c8)))))
        ;; the x face: m = 0.5 (M[c - 1] + M[c])
        (if (local.get $i)
          (then
            (local.set $m
              (f64.mul (f64.const 0.5)
                (f64.add
                  (f64.convert_i64_s (i64.load (i32.sub (i32.add (global.get $aM) (local.get $c8)) (i32.const 8))))
                  (local.get $mc))))
            (local.set $p (i32.add (global.get $aPX) (local.get $fx)))
            (if (f64.gt (local.get $m) (f64.const 1048576))
              (then
                (f64.store (i32.add (global.get $aUX) (local.get $fx))
                  (f64.mul (f64.div (f64.convert_i64_s (i64.load (local.get $p))) (local.get $m))
                    (f64.const 1024))))
              (else
                (f64.store (i32.add (global.get $aUX) (local.get $fx)) (f64.const 0))
                (call $f_add (i32.const 29) (i64.load (local.get $p)))  ;; tp[0]
                (i64.store (local.get $p) (i64.const 0))))))
        ;; the y face: m = 0.5 (M[c - nx] + M[c])
        (if (local.get $j)
          (then
            (local.set $m
              (f64.mul (f64.const 0.5)
                (f64.add
                  (f64.convert_i64_s
                    (i64.load (i32.sub (i32.add (global.get $aM) (local.get $c8)) (local.get $nx8))))
                  (local.get $mc))))
            (local.set $p (i32.add (global.get $aPY) (local.get $fy)))
            (if (f64.gt (local.get $m) (f64.const 1048576))
              (then
                (f64.store (i32.add (global.get $aUY) (local.get $fy))
                  (f64.mul (f64.div (f64.convert_i64_s (i64.load (local.get $p))) (local.get $m))
                    (f64.const 1024))))
              (else
                (f64.store (i32.add (global.get $aUY) (local.get $fy)) (f64.const 0))
                (call $f_add (i32.const 30) (i64.load (local.get $p)))  ;; tp[1]
                (i64.store (local.get $p) (i64.const 0))))))
        ;; the z face, b = c - SZ: m = (1.0 - wd(b)) M[b] + wd(c) M[c]
        (if (local.get $k)
          (then
            (local.set $m
              (f64.add
                (f64.mul
                  (f64.sub (f64.const 1) (call $f_wd (i32.sub (local.get $c) (local.get $sz))))
                  (f64.convert_i64_s
                    (i64.load (i32.sub (i32.add (global.get $aM) (local.get $c8)) (local.get $sz8)))))
                (f64.mul (call $f_wd (local.get $c)) (local.get $mc))))
            (local.set $p (i32.add (global.get $aPZ) (local.get $c8)))
            (if (f64.gt (local.get $m) (f64.const 1048576))
              (then
                (f64.store (i32.add (global.get $aUZ) (local.get $c8))
                  (f64.mul (f64.div (f64.convert_i64_s (i64.load (local.get $p))) (local.get $m))
                    (f64.const 1024))))
              (else
                (f64.store (i32.add (global.get $aUZ) (local.get $c8)) (f64.const 0))
                (call $f_add (i32.const 31) (i64.load (local.get $p)))  ;; tp[2]
                (i64.store (local.get $p) (i64.const 0))))))
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
        (local.set $fy (i32.add (local.get $fy) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $il)))
      (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl))))

;; ---------------------------------------------------------------------------------------------
;; the transport (B5)

;; $f_cr(d, r, fm) -> i64: the medium's term of a flux fm that leaves composite d for composite r (B5, 8):
;; N(((ST[r] != 2 ? pamb : 0.0) - (ST[d] != 2 ? pamb : 0.0)) VS[d] (abs(fm) R22)). Water that crosses between a
;; full composite and one that is not takes or leaves the medium's pressure times its volume.
(func $f_cr (param $d i32) (param $r i32) (param $fm i64) (result i64)
  (local $pamb f64)
  (local.set $pamb (f64.load offset=72 (global.get $FW5)))
  (call $f_n
    (f64.mul
      (f64.mul
        (f64.sub
          (select (local.get $pamb) (f64.const 0)
            (i32.ne (i32.load8_u (i32.add (global.get $aST) (local.get $r))) (i32.const 2)))
          (select (local.get $pamb) (f64.const 0)
            (i32.ne (i32.load8_u (i32.add (global.get $aST) (local.get $d))) (i32.const 2))))
        (f64.load (i32.add (global.get $aVS) (i32.shl (local.get $d) (i32.const 3)))))
      (f64.mul (f64.abs (f64.convert_i64_s (local.get $fm))) (f64.const 0x1p-22)))))

;; $f_side(c, st, fm, lo, hi): the z momentum that a level flux fm carries between composite c - st and c (B5,
;; 7). D is the composite the flux leaves and A the one it enters. The water leaves D's two z faces by D's
;; shares and lands on A's two by A's: L1 = N(aF dl R10), L2 = N(aF du R10), G1 = N(aF ub wd(A) R10) and
;; G2 = L1 + L2 - G1, so what lands is what left. lo: the layer has a face below it (k > 0); hi: one above
;; (k < nz - 1); at the floor and the top the difference goes to aw[2].
(func $f_side (param $c i32) (param $st i32) (param $fm i64) (param $lo i32) (param $hi i32)
  (local $d i32) (local $a i32) (local $d8 i32) (local $a8 i32) (local $sz8 i32)
  (local $af f64) (local $wdd f64) (local $dl f64) (local $du f64)
  (local $l1 i64) (local $l2 i64) (local $g1 i64) (local $g2 i64)
  (if (i64.eqz (local.get $fm)) (then (return)))
  (if (i64.gt_s (local.get $fm) (i64.const 0))
    (then
      (local.set $d (i32.sub (local.get $c) (local.get $st)))
      (local.set $a (local.get $c)))
    (else
      (local.set $d (local.get $c))
      (local.set $a (i32.sub (local.get $c) (local.get $st)))))
  (local.set $d8 (i32.shl (local.get $d) (i32.const 3)))
  (local.set $a8 (i32.shl (local.get $a) (i32.const 3)))
  (local.set $sz8 (i32.shl (i32.load offset=28 (global.get $FW5)) (i32.const 3)))
  (local.set $af (f64.abs (f64.convert_i64_s (local.get $fm))))
  (local.set $wdd (call $f_wd (local.get $d)))
  (local.set $dl (f64.mul (local.get $wdd) (f64.load (i32.add (global.get $aUZ) (local.get $d8)))))
  (local.set $du
    (f64.mul (f64.sub (f64.const 1) (local.get $wdd))
      (f64.load (i32.add (i32.add (global.get $aUZ) (local.get $d8)) (local.get $sz8)))))
  (local.set $l1 (call $f_n (f64.mul (f64.mul (local.get $af) (local.get $dl)) (f64.const 0x1p-10))))
  (local.set $l2 (call $f_n (f64.mul (f64.mul (local.get $af) (local.get $du)) (f64.const 0x1p-10))))
  (local.set $g1
    (call $f_n
      (f64.mul
        (f64.mul (f64.mul (local.get $af) (f64.add (local.get $dl) (local.get $du))) (call $f_wd (local.get $a)))
        (f64.const 0x1p-10))))
  (local.set $g2 (i64.sub (i64.add (local.get $l1) (local.get $l2)) (local.get $g1)))
  (if (local.get $lo)
    (then
      (local.set $d (i32.add (global.get $aDPZ) (local.get $d8)))
      (i64.store (local.get $d) (i64.sub (i64.load (local.get $d)) (local.get $l1)))
      (local.set $a (i32.add (global.get $aDPZ) (local.get $a8)))
      (i64.store (local.get $a) (i64.add (i64.load (local.get $a)) (local.get $g1))))
    (else (call $f_add (i32.const 25) (i64.sub (local.get $g1) (local.get $l1)))))  ;; aw[2]
  (if (local.get $hi)
    (then
      (local.set $d (i32.add (i32.add (global.get $aDPZ) (local.get $d8)) (local.get $sz8)))
      (i64.store (local.get $d) (i64.sub (i64.load (local.get $d)) (local.get $l2)))
      (local.set $a (i32.add (i32.add (global.get $aDPZ) (local.get $a8)) (local.get $sz8)))
      (i64.store (local.get $a) (i64.add (i64.load (local.get $a)) (local.get $g2))))
    (else (call $f_add (i32.const 25) (i64.sub (local.get $g2) (local.get $l2))))))  ;; aw[2]

;; $f_carry(dt): the transport. Five passes over the box:
;;   A  the flux of mass and of energy through every inner face (B5, 1 and 2);
;;   B  TH, the share of its outflow a composite can give (3);
;;   C  on every inner face: the limiter, the wet share (4), the medium's term (8), and DP <- 0;
;;   D  for every composite: the momentum its fluxes carry along x, y and z (5, 6, 7), then its stores (9);
;;   E  P += DP on every inner face (10).
;; Nothing of D reads a store, and a sum of integers has no order, so the passes give B5's numbers.
(func $f_carry (param $dt f64)
  (local $nx i32) (local $ny i32) (local $nz i32) (local $sz i32)
  (local $nx8 i32) (local $ny8 i32) (local $sz8 i32)
  (local $i i32) (local $j i32) (local $k i32) (local $lo i32) (local $hi i32)
  (local $c i32) (local $c8 i32) (local $fx i32) (local $fy i32) (local $d8 i32) (local $b8 i32)
  (local $fd i32) (local $p i32) (local $stf i32) (local $stb i32)
  (local $dtx f64) (local $dty f64) (local $dtz f64)
  (local $nu f64) (local $w f64) (local $th f64) (local $sw f64) (local $g f64) (local $wc f64)
  (local $fm i64) (local $q i64) (local $mf i64) (local $md i64) (local $out i64) (local $x i64)
  (local $a i64) (local $b i64) (local $ya i64) (local $yb i64) (local $d i64) (local $e i64)
  (local $corr i64) (local $m i64)
  (local.set $nx (i32.load offset=12 (global.get $FW5)))
  (local.set $ny (i32.load offset=16 (global.get $FW5)))
  (local.set $nz (i32.load offset=20 (global.get $FW5)))
  (local.set $sz (i32.load offset=28 (global.get $FW5)))
  (local.set $nx8 (i32.shl (local.get $nx) (i32.const 3)))
  (local.set $ny8 (i32.shl (local.get $ny) (i32.const 3)))
  (local.set $sz8 (i32.shl (local.get $sz) (i32.const 3)))
  (local.set $dtx (f64.div (local.get $dt) (f64.load offset=48 (global.get $FW5))))
  (local.set $dty (f64.div (local.get $dt) (f64.load offset=56 (global.get $FW5))))
  (local.set $dtz (f64.div (local.get $dt) (f64.load offset=64 (global.get $FW5))))

  ;; ---- pass A: the fluxes
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then
        ;; a layer at rest: no flux through its faces. The layer under it, where that one is not at rest,
        ;; reads the fluxes through this layer's lower z faces: they are 0
        (if (local.get $k)
          (then
            (if (i32.eqz
                  (i32.and (i32.shr_u (global.get $fQ) (i32.sub (local.get $k) (i32.const 1))) (i32.const 1)))
              (then
                (call $m_zero (i32.add (global.get $aFMZ) (local.get $c8)) (local.get $sz8))
                (call $m_zero (i32.add (global.get $aFEZ) (local.get $c8)) (local.get $sz8))))))
        (local.set $c (i32.add (local.get $c) (local.get $sz)))
        (local.set $c8 (i32.add (local.get $c8) (local.get $sz8)))
        (local.set $fx (i32.add (local.get $fx) (i32.add (local.get $sz8) (local.get $ny8))))
        (local.set $fy (i32.add (local.get $fy) (i32.add (local.get $sz8) (local.get $nx8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
    (local.set $j (i32.const 0))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $i (i32.const 0))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $i) (local.get $nx)))
        ;; 1. the x face: nu = UX dtx held to +-0.5; the donor d is upwind; FMX <- N(nu M[d]), FEX <- N(nu E[d])
        (if (local.get $i)
          (then
            (local.set $nu (f64.mul (f64.load (i32.add (global.get $aUX) (local.get $fx))) (local.get $dtx)))
            (local.set $nu (select (f64.const 0.5) (local.get $nu) (f64.gt (local.get $nu) (f64.const 0.5))))
            (local.set $nu (select (f64.const -0.5) (local.get $nu) (f64.lt (local.get $nu) (f64.const -0.5))))
            (local.set $d8
              (select (i32.sub (local.get $c8) (i32.const 8)) (local.get $c8)
                (f64.gt (local.get $nu) (f64.const 0))))
            (i64.store (i32.add (global.get $aFMX) (local.get $fx))
              (call $f_n
                (f64.mul (local.get $nu)
                  (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $d8)))))))
            (i64.store (i32.add (global.get $aFEX) (local.get $fx))
              (call $f_n
                (f64.mul (local.get $nu)
                  (f64.convert_i64_s (i64.load (i32.add (global.get $aE) (local.get $d8)))))))))
        ;; the y face, the same with c - nx
        (if (local.get $j)
          (then
            (local.set $nu (f64.mul (f64.load (i32.add (global.get $aUY) (local.get $fy))) (local.get $dty)))
            (local.set $nu (select (f64.const 0.5) (local.get $nu) (f64.gt (local.get $nu) (f64.const 0.5))))
            (local.set $nu (select (f64.const -0.5) (local.get $nu) (f64.lt (local.get $nu) (f64.const -0.5))))
            (local.set $d8
              (select (i32.sub (local.get $c8) (local.get $nx8)) (local.get $c8)
                (f64.gt (local.get $nu) (f64.const 0))))
            (i64.store (i32.add (global.get $aFMY) (local.get $fy))
              (call $f_n
                (f64.mul (local.get $nu)
                  (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $d8)))))))
            (i64.store (i32.add (global.get $aFEY) (local.get $fy))
              (call $f_n
                (f64.mul (local.get $nu)
                  (f64.convert_i64_s (i64.load (i32.add (global.get $aE) (local.get $d8)))))))))
        ;; 2. the z face f = c, b = c - SZ
        (if (local.get $k)
          (then
            (local.set $b8 (i32.sub (local.get $c8) (local.get $sz8)))
            (local.set $nu (f64.mul (f64.load (i32.add (global.get $aUZ) (local.get $c8))) (local.get $dtz)))
            (local.set $fm (i64.const 0))
            (local.set $d8 (local.get $b8))
            (local.set $stf (i32.load8_u (i32.add (global.get $aST) (local.get $c))))
            (if (i32.and (f64.lt (local.get $nu) (f64.const 0)) (i32.ne (local.get $stf) (i32.const 0)))
              (then
                ;; down, out of a composite that holds water
                (local.set $d8 (local.get $c8))
                (local.set $mf (i64.load (i32.add (global.get $aM) (local.get $c8))))
                (if (i32.eq (local.get $stf) (i32.const 1))
                  (then
                    ;; a layer falls off a shared composite: q = N(-nu/VS[f] S40), F = -(M[f] < q ? M[f] : q)
                    (local.set $q
                      (call $f_n
                        (f64.mul
                          (f64.div (f64.neg (local.get $nu))
                            (f64.load (i32.add (global.get $aVS) (local.get $c8))))
                          (f64.const 1099511627776))))
                    (local.set $fm
                      (i64.sub (i64.const 0)
                        (select (local.get $mf) (local.get $q) (i64.lt_s (local.get $mf) (local.get $q))))))
                  (else
                    ;; F = N((nu > -0.5 ? nu : -0.5) M[f])
                    (local.set $fm
                      (call $f_n
                        (f64.mul
                          (select (local.get $nu) (f64.const -0.5) (f64.gt (local.get $nu) (f64.const -0.5)))
                          (f64.convert_i64_s (local.get $mf))))))))
              (else
                (local.set $stb
                  (i32.load8_u (i32.add (global.get $aST) (i32.sub (local.get $c) (local.get $sz)))))
                (if (i32.eq (local.get $stb) (i32.const 2))
                  (then
                    ;; up, out of a full composite: F = N((nu < 0.5 ? nu : 0.5) M[b]) where nu > 0
                    (if (f64.gt (local.get $nu) (f64.const 0))
                      (then
                        (local.set $fm
                          (call $f_n
                            (f64.mul
                              (select (local.get $nu) (f64.const 0.5) (f64.lt (local.get $nu) (f64.const 0.5)))
                              (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $b8))))))))))
                  (else
                    (if (i32.and (i32.eq (local.get $stb) (i32.const 1))
                          (i32.eqz
                            (i32.load8_u (i32.add (global.get $aSET) (i32.sub (local.get $c) (local.get $sz))))))
                      (then
                        ;; water in flight rises at its own speed: w = UZ[b] dtz, F = N((w < 0.5 ? w : 0.5) M[b])
                        (local.set $w
                          (f64.mul (f64.load (i32.add (global.get $aUZ) (local.get $b8))) (local.get $dtz)))
                        (if (f64.gt (local.get $w) (f64.const 0))
                          (then
                            (local.set $fm
                              (call $f_n
                                (f64.mul
                                  (select (local.get $w) (f64.const 0.5) (f64.lt (local.get $w) (f64.const 0.5)))
                                  (f64.convert_i64_s
                                    (i64.load (i32.add (global.get $aM) (local.get $b8)))))))))))))))
            (i64.store (i32.add (global.get $aFMZ) (local.get $c8)) (local.get $fm))
            ;; FEZ <- M[d] > 0 ? N(F E[d]/M[d]) : 0
            (local.set $md (i64.load (i32.add (global.get $aM) (local.get $d8))))
            (i64.store (i32.add (global.get $aFEZ) (local.get $c8))
              (if (result i64) (i64.gt_s (local.get $md) (i64.const 0))
                (then
                  (call $f_n
                    (f64.div
                      (f64.mul (f64.convert_i64_s (local.get $fm))
                        (f64.convert_i64_s (i64.load (i32.add (global.get $aE) (local.get $d8)))))
                      (f64.convert_i64_s (local.get $md)))))
                (else (i64.const 0))))))
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
        (local.set $fy (i32.add (local.get $fy) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $il)))
      (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))

  ;; ---- pass B: 3. no composite gives more than it holds: TH <- out > M ? M/out : 1.0
  (local.set $k (i32.const 0))
  (local.set $c8 (i32.const 0))
  (local.set $fx (i32.const 0))
  (local.set $fy (i32.const 0))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then
        ;; a layer at rest gives nothing
        (local.set $c8 (i32.add (local.get $c8) (local.get $sz8)))
        (local.set $fx (i32.add (local.get $fx) (i32.add (local.get $sz8) (local.get $ny8))))
        (local.set $fy (i32.add (local.get $fy) (i32.add (local.get $sz8) (local.get $nx8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
    (local.set $j (i32.const 0))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $i (i32.const 0))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $i) (local.get $nx)))
        (local.set $out (i64.const 0))
        (local.set $a (i64.load (i32.add (global.get $aFMX) (local.get $fx))))
        (if (i64.lt_s (local.get $a) (i64.const 0))
          (then (local.set $out (i64.sub (local.get $out) (local.get $a)))))
        (local.set $a (i64.load offset=8 (i32.add (global.get $aFMX) (local.get $fx))))
        (if (i64.gt_s (local.get $a) (i64.const 0))
          (then (local.set $out (i64.add (local.get $out) (local.get $a)))))
        (local.set $a (i64.load (i32.add (global.get $aFMY) (local.get $fy))))
        (if (i64.lt_s (local.get $a) (i64.const 0))
          (then (local.set $out (i64.sub (local.get $out) (local.get $a)))))
        (local.set $a (i64.load (i32.add (i32.add (global.get $aFMY) (local.get $fy)) (local.get $nx8))))
        (if (i64.gt_s (local.get $a) (i64.const 0))
          (then (local.set $out (i64.add (local.get $out) (local.get $a)))))
        (local.set $a (i64.load (i32.add (global.get $aFMZ) (local.get $c8))))
        (if (i64.lt_s (local.get $a) (i64.const 0))
          (then (local.set $out (i64.sub (local.get $out) (local.get $a)))))
        (local.set $a (i64.load (i32.add (i32.add (global.get $aFMZ) (local.get $c8)) (local.get $sz8))))
        (if (i64.gt_s (local.get $a) (i64.const 0))
          (then (local.set $out (i64.add (local.get $out) (local.get $a)))))
        (local.set $m (i64.load (i32.add (global.get $aM) (local.get $c8))))
        (f64.store (i32.add (global.get $aTH) (local.get $c8))
          (if (result f64) (i64.gt_s (local.get $out) (local.get $m))
            (then (f64.div (f64.convert_i64_s (local.get $m)) (f64.convert_i64_s (local.get $out))))
            (else (f64.const 1))))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
        (local.set $fy (i32.add (local.get $fy) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $il)))
      (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))

  ;; ---- pass C: on every inner face the limiter (3), the wet share (4), the medium's term (8), and DP <- 0
  (local.set $k (i32.const 0))
  (local.set $c (i32.const 0))
  (local.set $c8 (i32.const 0))
  (local.set $fx (i32.const 0))
  (local.set $fy (i32.const 0))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then
        ;; a layer at rest: nothing to limit, and no pass reads its faces' WV, CR or DP
        (local.set $c (i32.add (local.get $c) (local.get $sz)))
        (local.set $c8 (i32.add (local.get $c8) (local.get $sz8)))
        (local.set $fx (i32.add (local.get $fx) (i32.add (local.get $sz8) (local.get $ny8))))
        (local.set $fy (i32.add (local.get $fy) (i32.add (local.get $sz8) (local.get $nx8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
    (local.set $j (i32.const 0))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $i (i32.const 0))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $i) (local.get $nx)))
        ;; the x face
        (if (local.get $i)
          (then
            (local.set $b8 (i32.sub (local.get $c8) (i32.const 8)))
            (local.set $fm (i64.load (i32.add (global.get $aFMX) (local.get $fx))))
            ;; th = TH[F > 0 ? below : c]; where th < 1, F <- N(th F) and the energy's flux <- N(th FE)
            (local.set $th
              (f64.load
                (i32.add (global.get $aTH)
                  (select (local.get $b8) (local.get $c8) (i64.gt_s (local.get $fm) (i64.const 0))))))
            (if (f64.lt (local.get $th) (f64.const 1))
              (then
                (local.set $fm (call $f_n (f64.mul (local.get $th) (f64.convert_i64_s (local.get $fm)))))
                (i64.store (i32.add (global.get $aFMX) (local.get $fx)) (local.get $fm))
                (local.set $p (i32.add (global.get $aFEX) (local.get $fx)))
                (i64.store (local.get $p)
                  (call $f_n (f64.mul (local.get $th) (f64.convert_i64_s (i64.load (local.get $p))))))))
            ;; WV <- sw = 0 ? 1.0 : clamp(F R40 VS[F > 0 ? below : c]/sw)
            (local.set $sw (f64.mul (f64.load (i32.add (global.get $aUX) (local.get $fx))) (local.get $dtx)))
            (f64.store (i32.add (global.get $aWVX) (local.get $fx))
              (if (result f64) (f64.eq (local.get $sw) (f64.const 0))
                (then (f64.const 1))
                (else
                  (call $p_clamp
                    (f64.div
                      (f64.mul
                        (f64.mul (f64.convert_i64_s (local.get $fm)) (f64.const 0x1p-40))
                        (f64.load
                          (i32.add (global.get $aVS)
                            (select (local.get $b8) (local.get $c8) (i64.gt_s (local.get $fm) (i64.const 0))))))
                      (local.get $sw))))))
            ;; CR <- 0 where F = 0, else the medium's term with D the composite the flux leaves
            (i64.store (i32.add (global.get $aCRX) (local.get $fx))
              (if (result i64) (i64.eqz (local.get $fm))
                (then (i64.const 0))
                (else
                  (if (result i64) (i64.gt_s (local.get $fm) (i64.const 0))
                    (then (call $f_cr (i32.sub (local.get $c) (i32.const 1)) (local.get $c) (local.get $fm)))
                    (else (call $f_cr (local.get $c) (i32.sub (local.get $c) (i32.const 1)) (local.get $fm)))))))
            (i64.store (i32.add (global.get $aDPX) (local.get $fx)) (i64.const 0))))
        ;; the y face
        (if (local.get $j)
          (then
            (local.set $b8 (i32.sub (local.get $c8) (local.get $nx8)))
            (local.set $fm (i64.load (i32.add (global.get $aFMY) (local.get $fy))))
            (local.set $th
              (f64.load
                (i32.add (global.get $aTH)
                  (select (local.get $b8) (local.get $c8) (i64.gt_s (local.get $fm) (i64.const 0))))))
            (if (f64.lt (local.get $th) (f64.const 1))
              (then
                (local.set $fm (call $f_n (f64.mul (local.get $th) (f64.convert_i64_s (local.get $fm)))))
                (i64.store (i32.add (global.get $aFMY) (local.get $fy)) (local.get $fm))
                (local.set $p (i32.add (global.get $aFEY) (local.get $fy)))
                (i64.store (local.get $p)
                  (call $f_n (f64.mul (local.get $th) (f64.convert_i64_s (i64.load (local.get $p))))))))
            (local.set $sw (f64.mul (f64.load (i32.add (global.get $aUY) (local.get $fy))) (local.get $dty)))
            (f64.store (i32.add (global.get $aWVY) (local.get $fy))
              (if (result f64) (f64.eq (local.get $sw) (f64.const 0))
                (then (f64.const 1))
                (else
                  (call $p_clamp
                    (f64.div
                      (f64.mul
                        (f64.mul (f64.convert_i64_s (local.get $fm)) (f64.const 0x1p-40))
                        (f64.load
                          (i32.add (global.get $aVS)
                            (select (local.get $b8) (local.get $c8) (i64.gt_s (local.get $fm) (i64.const 0))))))
                      (local.get $sw))))))
            (i64.store (i32.add (global.get $aCRY) (local.get $fy))
              (if (result i64) (i64.eqz (local.get $fm))
                (then (i64.const 0))
                (else
                  (if (result i64) (i64.gt_s (local.get $fm) (i64.const 0))
                    (then (call $f_cr (i32.sub (local.get $c) (local.get $nx)) (local.get $c) (local.get $fm)))
                    (else (call $f_cr (local.get $c) (i32.sub (local.get $c) (local.get $nx)) (local.get $fm)))))))
            (i64.store (i32.add (global.get $aDPY) (local.get $fy)) (i64.const 0))))
        ;; the z face: at rest it is wet where both its composites are full, else dry
        (if (local.get $k)
          (then
            (local.set $b8 (i32.sub (local.get $c8) (local.get $sz8)))
            (local.set $fm (i64.load (i32.add (global.get $aFMZ) (local.get $c8))))
            (local.set $th
              (f64.load
                (i32.add (global.get $aTH)
                  (select (local.get $b8) (local.get $c8) (i64.gt_s (local.get $fm) (i64.const 0))))))
            (if (f64.lt (local.get $th) (f64.const 1))
              (then
                (local.set $fm (call $f_n (f64.mul (local.get $th) (f64.convert_i64_s (local.get $fm)))))
                (i64.store (i32.add (global.get $aFMZ) (local.get $c8)) (local.get $fm))
                (local.set $p (i32.add (global.get $aFEZ) (local.get $c8)))
                (i64.store (local.get $p)
                  (call $f_n (f64.mul (local.get $th) (f64.convert_i64_s (i64.load (local.get $p))))))))
            (local.set $sw (f64.mul (f64.load (i32.add (global.get $aUZ) (local.get $c8))) (local.get $dtz)))
            (f64.store (i32.add (global.get $aWVZ) (local.get $c8))
              (if (result f64) (f64.eq (local.get $sw) (f64.const 0))
                (then
                  (select (f64.const 1) (f64.const 0)
                    (i32.and
                      (i32.eq (i32.load8_u (i32.add (global.get $aST) (local.get $c))) (i32.const 2))
                      (i32.eq
                        (i32.load8_u (i32.add (global.get $aST) (i32.sub (local.get $c) (local.get $sz))))
                        (i32.const 2)))))
                (else
                  (call $p_clamp
                    (f64.div
                      (f64.mul
                        (f64.mul (f64.convert_i64_s (local.get $fm)) (f64.const 0x1p-40))
                        (f64.load
                          (i32.add (global.get $aVS)
                            (select (local.get $b8) (local.get $c8) (i64.gt_s (local.get $fm) (i64.const 0))))))
                      (local.get $sw))))))
            (i64.store (i32.add (global.get $aCRZ) (local.get $c8))
              (if (result i64) (i64.eqz (local.get $fm))
                (then (i64.const 0))
                (else
                  (if (result i64) (i64.gt_s (local.get $fm) (i64.const 0))
                    (then (call $f_cr (i32.sub (local.get $c) (local.get $sz)) (local.get $c) (local.get $fm)))
                    (else (call $f_cr (local.get $c) (i32.sub (local.get $c) (local.get $sz)) (local.get $fm)))))))
            (i64.store (i32.add (global.get $aDPZ) (local.get $c8)) (i64.const 0))))
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
        (local.set $fy (i32.add (local.get $fy) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $il)))
      (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))

  ;; ---- pass D: the momentum each composite's fluxes carry (5, 6, 7), then its stores (9)
  (local.set $k (i32.const 0))
  (local.set $c (i32.const 0))
  (local.set $c8 (i32.const 0))
  (local.set $fx (i32.const 0))
  (local.set $fy (i32.const 0))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then
        ;; a layer at rest: its fluxes are 0, they carry no momentum and its stores stand
        (local.set $c (i32.add (local.get $c) (local.get $sz)))
        (local.set $c8 (i32.add (local.get $c8) (local.get $sz8)))
        (local.set $fx (i32.add (local.get $fx) (i32.add (local.get $sz8) (local.get $ny8))))
        (local.set $fy (i32.add (local.get $fy) (i32.add (local.get $sz8) (local.get $nx8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
    (local.set $lo (i32.ne (local.get $k) (i32.const 0)))
    (local.set $hi (i32.lt_u (local.get $k) (i32.sub (local.get $nz) (i32.const 1))))
    (local.set $j (i32.const 0))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $i (i32.const 0))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $i) (local.get $nx)))
        ;; the composite's six fluxes of mass: a, b through its x faces, ya, yb its y faces, d, e its z faces
        (local.set $a (i64.load (i32.add (global.get $aFMX) (local.get $fx))))
        (local.set $b (i64.load offset=8 (i32.add (global.get $aFMX) (local.get $fx))))
        (local.set $ya (i64.load (i32.add (global.get $aFMY) (local.get $fy))))
        (local.set $yb (i64.load (i32.add (i32.add (global.get $aFMY) (local.get $fy)) (local.get $nx8))))
        (local.set $d (i64.load (i32.add (global.get $aFMZ) (local.get $c8))))
        (local.set $e (i64.load (i32.add (i32.add (global.get $aFMZ) (local.get $c8)) (local.get $sz8))))

        ;; 5. along x. G = 0.5 (a + b); X = N(G (G > 0 ? UX[fl] : UX[fr]) R10); it leaves the lower face and
        ;; lands on the upper, or goes to aw[0] at a wall
        (local.set $g
          (f64.mul (f64.const 0.5) (f64.add (f64.convert_i64_s (local.get $a)) (f64.convert_i64_s (local.get $b)))))
        (local.set $x
          (call $f_n
            (f64.mul
              (f64.mul (local.get $g)
                (f64.load
                  (i32.add (i32.add (global.get $aUX) (local.get $fx))
                    (select (i32.const 0) (i32.const 8) (f64.gt (local.get $g) (f64.const 0))))))
              (f64.const 0x1p-10))))
        (if (local.get $i)
          (then
            (local.set $p (i32.add (global.get $aDPX) (local.get $fx)))
            (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $x))))
          (else (call $f_add (i32.const 23) (i64.sub (i64.const 0) (local.get $x)))))  ;; aw[0]
        (if (i32.lt_u (local.get $i) (i32.sub (local.get $nx) (i32.const 1)))
          (then
            (local.set $p (i32.add (i32.add (global.get $aDPX) (local.get $fx)) (i32.const 8)))
            (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x))))
          (else (call $f_add (i32.const 23) (local.get $x))))  ;; aw[0]
        (if (local.get $i)
          (then
            ;; x momentum carried up through the z faces of c - 1 and c, between the x faces of c - SZ and c
            (if (local.get $k)
              (then
                (local.set $fd (i32.sub (i32.sub (local.get $fx) (local.get $sz8)) (local.get $ny8)))
                (local.set $g
                  (f64.mul (f64.const 0.5)
                    (f64.add
                      (f64.convert_i64_s
                        (i64.load (i32.sub (i32.add (global.get $aFMZ) (local.get $c8)) (i32.const 8))))
                      (f64.convert_i64_s (local.get $d)))))
                (local.set $x
                  (call $f_n
                    (f64.mul
                      (f64.mul (local.get $g)
                        (f64.load
                          (i32.add (global.get $aUX)
                            (select (local.get $fd) (local.get $fx) (f64.gt (local.get $g) (f64.const 0))))))
                      (f64.const 0x1p-10))))
                (local.set $p (i32.add (global.get $aDPX) (local.get $fx)))
                (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x)))
                (local.set $p (i32.add (global.get $aDPX) (local.get $fd)))
                (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $x)))))
            ;; and along y through the y faces of c - 1 and c, between the x faces of c - nx and c
            (if (local.get $j)
              (then
                (local.set $fd (i32.sub (i32.sub (local.get $fx) (local.get $nx8)) (i32.const 8)))
                (local.set $g
                  (f64.mul (f64.const 0.5)
                    (f64.add
                      (f64.convert_i64_s
                        (i64.load (i32.sub (i32.add (global.get $aFMY) (local.get $fy)) (i32.const 8))))
                      (f64.convert_i64_s (local.get $ya)))))
                (local.set $x
                  (call $f_n
                    (f64.mul
                      (f64.mul (local.get $g)
                        (f64.load
                          (i32.add (global.get $aUX)
                            (select (local.get $fd) (local.get $fx) (f64.gt (local.get $g) (f64.const 0))))))
                      (f64.const 0x1p-10))))
                (local.set $p (i32.add (global.get $aDPX) (local.get $fx)))
                (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x)))
                (local.set $p (i32.add (global.get $aDPX) (local.get $fd)))
                (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $x)))))))

        ;; 6. along y, the same with ff = fy and fb = fy + 8 nx, and aw[1]
        (local.set $g
          (f64.mul (f64.const 0.5) (f64.add (f64.convert_i64_s (local.get $ya)) (f64.convert_i64_s (local.get $yb)))))
        (local.set $x
          (call $f_n
            (f64.mul
              (f64.mul (local.get $g)
                (f64.load
                  (i32.add (i32.add (global.get $aUY) (local.get $fy))
                    (select (i32.const 0) (local.get $nx8) (f64.gt (local.get $g) (f64.const 0))))))
              (f64.const 0x1p-10))))
        (if (local.get $j)
          (then
            (local.set $p (i32.add (global.get $aDPY) (local.get $fy)))
            (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $x))))
          (else (call $f_add (i32.const 24) (i64.sub (i64.const 0) (local.get $x)))))  ;; aw[1]
        (if (i32.lt_u (local.get $j) (i32.sub (local.get $ny) (i32.const 1)))
          (then
            (local.set $p (i32.add (i32.add (global.get $aDPY) (local.get $fy)) (local.get $nx8)))
            (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x))))
          (else (call $f_add (i32.const 24) (local.get $x))))  ;; aw[1]
        (if (local.get $j)
          (then
            ;; y momentum carried up through the z faces of c - nx and c, between the y faces of c - SZ and c
            (if (local.get $k)
              (then
                (local.set $fd (i32.sub (i32.sub (local.get $fy) (local.get $sz8)) (local.get $nx8)))
                (local.set $g
                  (f64.mul (f64.const 0.5)
                    (f64.add
                      (f64.convert_i64_s
                        (i64.load (i32.sub (i32.add (global.get $aFMZ) (local.get $c8)) (local.get $nx8))))
                      (f64.convert_i64_s (local.get $d)))))
                (local.set $x
                  (call $f_n
                    (f64.mul
                      (f64.mul (local.get $g)
                        (f64.load
                          (i32.add (global.get $aUY)
                            (select (local.get $fd) (local.get $fy) (f64.gt (local.get $g) (f64.const 0))))))
                      (f64.const 0x1p-10))))
                (local.set $p (i32.add (global.get $aDPY) (local.get $fy)))
                (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x)))
                (local.set $p (i32.add (global.get $aDPY) (local.get $fd)))
                (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $x)))))
            ;; and along x through the x faces of c - nx and c, between the y faces of c - 1 and c
            (if (local.get $i)
              (then
                (local.set $fd (i32.sub (local.get $fy) (i32.const 8)))
                (local.set $g
                  (f64.mul (f64.const 0.5)
                    (f64.add
                      (f64.convert_i64_s
                        (i64.load
                          (i32.sub (i32.sub (i32.add (global.get $aFMX) (local.get $fx)) (local.get $nx8))
                            (i32.const 8))))
                      (f64.convert_i64_s (local.get $a)))))
                (local.set $x
                  (call $f_n
                    (f64.mul
                      (f64.mul (local.get $g)
                        (f64.load
                          (i32.add (global.get $aUY)
                            (select (local.get $fd) (local.get $fy) (f64.gt (local.get $g) (f64.const 0))))))
                      (f64.const 0x1p-10))))
                (local.set $p (i32.add (global.get $aDPY) (local.get $fy)))
                (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x)))
                (local.set $p (i32.add (global.get $aDPY) (local.get $fd)))
                (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $x)))))))

        ;; 7. along z: a composite's mass rides its two z faces by the shares wd and 1 - wd.
        ;; G = wd(c) e + (1.0 - wd(c)) d; X = N(G (G > 0 ? UZ[lo] : UZ[up]) R10)
        (local.set $wc (call $f_wd (local.get $c)))
        (local.set $g
          (f64.add
            (f64.mul (local.get $wc) (f64.convert_i64_s (local.get $e)))
            (f64.mul (f64.sub (f64.const 1) (local.get $wc)) (f64.convert_i64_s (local.get $d)))))
        (local.set $x
          (call $f_n
            (f64.mul
              (f64.mul (local.get $g)
                (f64.load
                  (i32.add (i32.add (global.get $aUZ) (local.get $c8))
                    (select (i32.const 0) (local.get $sz8) (f64.gt (local.get $g) (f64.const 0))))))
              (f64.const 0x1p-10))))
        (if (local.get $lo)
          (then
            (local.set $p (i32.add (global.get $aDPZ) (local.get $c8)))
            (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $x))))
          (else (call $f_add (i32.const 25) (i64.sub (i64.const 0) (local.get $x)))))  ;; aw[2]
        (if (local.get $hi)
          (then
            (local.set $p (i32.add (i32.add (global.get $aDPZ) (local.get $c8)) (local.get $sz8)))
            (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x))))
          (else (call $f_add (i32.const 25) (local.get $x))))  ;; aw[2]
        ;; z momentum carried level, by the flux through the lower x face and through the lower y face
        (if (local.get $i)
          (then (call $f_side (local.get $c) (i32.const 1) (local.get $a) (local.get $lo) (local.get $hi))))
        (if (local.get $j)
          (then (call $f_side (local.get $c) (local.get $nx) (local.get $ya) (local.get $lo) (local.get $hi))))

        ;; 9. the stores. corr: the medium's term of every face through which water came in
        (local.set $corr (i64.const 0))
        (if (i64.gt_s (local.get $a) (i64.const 0))
          (then
            (local.set $corr
              (i64.add (local.get $corr) (i64.load (i32.add (global.get $aCRX) (local.get $fx)))))))
        (if (i64.lt_s (local.get $b) (i64.const 0))
          (then
            (local.set $corr
              (i64.add (local.get $corr) (i64.load offset=8 (i32.add (global.get $aCRX) (local.get $fx)))))))
        (if (i64.gt_s (local.get $ya) (i64.const 0))
          (then
            (local.set $corr
              (i64.add (local.get $corr) (i64.load (i32.add (global.get $aCRY) (local.get $fy)))))))
        (if (i64.lt_s (local.get $yb) (i64.const 0))
          (then
            (local.set $corr
              (i64.add (local.get $corr)
                (i64.load (i32.add (i32.add (global.get $aCRY) (local.get $fy)) (local.get $nx8)))))))
        (if (i64.gt_s (local.get $d) (i64.const 0))
          (then
            (local.set $corr
              (i64.add (local.get $corr) (i64.load (i32.add (global.get $aCRZ) (local.get $c8)))))))
        (if (i64.lt_s (local.get $e) (i64.const 0))
          (then
            (local.set $corr
              (i64.add (local.get $corr)
                (i64.load (i32.add (i32.add (global.get $aCRZ) (local.get $c8)) (local.get $sz8)))))))
        ;; M += a - b + ya - yb + d - e
        (local.set $m
          (i64.add (i64.load (i32.add (global.get $aM) (local.get $c8)))
            (i64.sub
              (i64.add
                (i64.sub (i64.add (i64.sub (local.get $a) (local.get $b)) (local.get $ya)) (local.get $yb))
                (local.get $d))
              (local.get $e))))
        ;; E += FEX[fx] - FEX[fx + 1] + FEY[fy] - FEY[fy + nx] + FEZ[c] - FEZ[c + SZ] + corr
        (local.set $q
          (i64.add (i64.load (i32.add (global.get $aE) (local.get $c8)))
            (i64.add
              (i64.sub
                (i64.add
                  (i64.sub
                    (i64.add
                      (i64.sub
                        (i64.load (i32.add (global.get $aFEX) (local.get $fx)))
                        (i64.load offset=8 (i32.add (global.get $aFEX) (local.get $fx))))
                      (i64.load (i32.add (global.get $aFEY) (local.get $fy))))
                    (i64.load (i32.add (i32.add (global.get $aFEY) (local.get $fy)) (local.get $nx8))))
                  (i64.load (i32.add (global.get $aFEZ) (local.get $c8))))
                (i64.load (i32.add (i32.add (global.get $aFEZ) (local.get $c8)) (local.get $sz8))))
              (local.get $corr))))
        (call $f_add (i32.const 3) (local.get $corr))  ;; flow
        ;; a composite left with under MMIN of mass is emptied, and what it held is booked
        (if (i64.lt_s (local.get $m) (i64.const 1048576))
          (then
            (call $f_add (i32.const 1) (local.get $m))  ;; lostM
            (call $f_add (i32.const 15) (local.get $q))  ;; lostE
            (local.set $m (i64.const 0))
            (local.set $q (i64.const 0))))
        (i64.store (i32.add (global.get $aM) (local.get $c8)) (local.get $m))
        (i64.store (i32.add (global.get $aE) (local.get $c8)) (local.get $q))

        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
        (local.set $fy (i32.add (local.get $fy) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $il)))
      (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))

  ;; ---- pass E: 10. the momenta, P += DP on every inner face
  (local.set $k (i32.const 0))
  (local.set $c8 (i32.const 0))
  (local.set $fx (i32.const 0))
  (local.set $fy (i32.const 0))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then
        ;; a layer at rest: no momentum came
        (local.set $c8 (i32.add (local.get $c8) (local.get $sz8)))
        (local.set $fx (i32.add (local.get $fx) (i32.add (local.get $sz8) (local.get $ny8))))
        (local.set $fy (i32.add (local.get $fy) (i32.add (local.get $sz8) (local.get $nx8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
    (local.set $j (i32.const 0))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $i (i32.const 0))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $i) (local.get $nx)))
        (if (local.get $i)
          (then
            (local.set $p (i32.add (global.get $aPX) (local.get $fx)))
            (i64.store (local.get $p)
              (i64.add (i64.load (local.get $p)) (i64.load (i32.add (global.get $aDPX) (local.get $fx)))))))
        (if (local.get $j)
          (then
            (local.set $p (i32.add (global.get $aPY) (local.get $fy)))
            (i64.store (local.get $p)
              (i64.add (i64.load (local.get $p)) (i64.load (i32.add (global.get $aDPY) (local.get $fy)))))))
        (if (local.get $k)
          (then
            (local.set $p (i32.add (global.get $aPZ) (local.get $c8)))
            (i64.store (local.get $p)
              (i64.add (i64.load (local.get $p)) (i64.load (i32.add (global.get $aDPZ) (local.get $c8)))))))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
        (local.set $fy (i32.add (local.get $fy) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $il)))
      (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl))))

;; ---------------------------------------------------------------------------------------------
;; the read (B6)

;; $f_rvu(v, u, hint) -> i32: the read by volume and energy; -1 unless both are finite.
(func $f_rvu (param $v f64) (param $u f64) (param $hint i32) (result i32)
  (if (i32.eqz
        (i32.and (f64.eq (f64.sub (local.get $v) (local.get $v)) (f64.const 0))
          (f64.eq (f64.sub (local.get $u) (local.get $u)) (f64.const 0))))
    (then (return (i32.const -1))))
  (call $p_vu (local.get $v) (local.get $u) (local.get $hint)))

;; $f_rph(h, hint) -> i32: the read on the medium's isobar, by pamb and the enthalpy h. Where h is not finite
;; or the read gives no state: isoFail + 1, and -1.
(func $f_rph (param $h f64) (param $hint i32) (result i32)
  (local $e i32)
  (local.set $e (i32.const -1))
  (if (f64.eq (f64.sub (local.get $h) (local.get $h)) (f64.const 0))
    (then
      (local.set $e
        (call $p_ph (f64.load offset=72 (global.get $FW5)) (local.get $h) (local.get $hint)))))
  (if (i32.lt_s (local.get $e) (i32.const 0))
    (then
      (i64.store offset=216 (global.get $FW5)
        (i64.add (i64.load offset=216 (global.get $FW5)) (i64.const 1)))  ;; isoFail
      (return (i32.const -1))))
  (local.get $e))

;; $f_phases(c, e, v): the phases of the read that element e answered, for composite c of volume v (B6). For
;; each phase the element holds with a share over 1e-12: its share of the volume f = x vp/v goes to steam's FV
;; (and x to XV), the liquid's FL or the ice's FI (and x to XI; ICE takes the phase where f > 1e-9). The
;; lightest phase gives VL, XL, UL and LPH, the heaviest VH, XH, UH.
(func $f_phases (param $c i32) (param $e i32) (param $v f64)
  (local $o i32) (local $el i32) (local $j i32) (local $p i32) (local $c8 i32) (local $ice i32) (local $pl i32)
  (local $x f64) (local $vp f64) (local $up f64) (local $f f64)
  (local $fv f64) (local $fl f64) (local $fi f64) (local $xv f64) (local $xi f64)
  (local $xl f64) (local $vl f64) (local $ul f64) (local $xh f64) (local $vh f64) (local $uh f64)
  (local.set $el (call $p_el (local.get $e)))
  (local.set $vh (f64.const inf))
  (local.set $pl (i32.const -1))
  (block $jd (loop $jl
    (br_if $jd (i32.ge_u (local.get $j) (i32.const 3)))
    (block $next
      (local.set $p (i32.load8_s offset=17 (i32.add (local.get $el) (local.get $j))))
      (br_if $next (i32.lt_s (local.get $p) (i32.const 0)))
      (local.set $o (i32.add (global.get $PH5) (i32.shl (local.get $j) (i32.const 3))))
      (local.set $x (f64.load offset=192 (local.get $o)))  ;; OUT[5 + j]
      (br_if $next (i32.eqz (f64.gt (local.get $x) (f64.const 1e-12))))
      (local.set $vp (f64.load offset=216 (local.get $o)))  ;; OUT[8 + j]
      (local.set $up (f64.load offset=240 (local.get $o)))  ;; OUT[11 + j]
      (local.set $f (f64.div (f64.mul (local.get $x) (local.get $vp)) (local.get $v)))
      (if (i32.eqz (local.get $p))
        (then
          (local.set $fv (f64.add (local.get $fv) (local.get $f)))
          (local.set $xv (f64.add (local.get $xv) (local.get $x))))
        (else
          (if (i32.eq (local.get $p) (i32.const 1))
            (then (local.set $fl (f64.add (local.get $fl) (local.get $f))))
            (else
              (local.set $fi (f64.add (local.get $fi) (local.get $f)))
              (local.set $xi (f64.add (local.get $xi) (local.get $x)))
              (if (f64.gt (local.get $f) (f64.const 1e-9))
                (then (local.set $ice (local.get $p))))))))
      (if (f64.gt (local.get $vp) (local.get $vl))
        (then
          (local.set $vl (local.get $vp))
          (local.set $xl (local.get $x))
          (local.set $ul (local.get $up))
          (local.set $pl (local.get $p))))
      (if (f64.lt (local.get $vp) (local.get $vh))
        (then
          (local.set $vh (local.get $vp))
          (local.set $xh (local.get $x))
          (local.set $uh (local.get $up)))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br $jl)))
  (local.set $c8 (i32.shl (local.get $c) (i32.const 3)))
  (f64.store (i32.add (global.get $aFV) (local.get $c8)) (local.get $fv))
  (f64.store (i32.add (global.get $aFL) (local.get $c8)) (local.get $fl))
  (f64.store (i32.add (global.get $aFI) (local.get $c8)) (local.get $fi))
  (i32.store8 (i32.add (global.get $aICE) (local.get $c)) (local.get $ice))
  (f64.store (i32.add (global.get $aXV) (local.get $c8)) (local.get $xv))
  (f64.store (i32.add (global.get $aXI) (local.get $c8)) (local.get $xi))
  (f64.store (i32.add (global.get $aXL) (local.get $c8)) (local.get $xl))
  (f64.store (i32.add (global.get $aVL) (local.get $c8)) (local.get $vl))
  (f64.store (i32.add (global.get $aUL) (local.get $c8)) (local.get $ul))
  (i32.store8 (i32.add (global.get $aLPH) (local.get $c)) (local.get $pl))
  (f64.store (i32.add (global.get $aXH) (local.get $c8)) (local.get $xh))
  (f64.store (i32.add (global.get $aVH) (local.get $c8)) (local.get $vh))
  (f64.store (i32.add (global.get $aUH) (local.get $c8)) (local.get $uh)))

;; $f_read: every composite's state from its volume and its energy, in the order of the index. ST0 holds the
;; states before the pass: a level neighbour is seen as it was, the composite below as it now is, the one
;; above as it was. A composite is empty (0) with no more than MMIN of mass; shared (1) where its water at the
;; medium's pressure takes less than its volume; full (2) where its volume and energy alone give a state; and
;; off the sheet where no read answers: then off + 1, offc <- c, and it keeps its state and every word but KS, and
;; but P, PT and PL where it was not full: these take the medium's pressure.
;; After the last composite sig, c2max and pmax hold the greatest signal speed, sound speed squared and pressure.
;; Where a read answers, the beat's C2 takes the sound speed squared.
(func $f_read
  (local $o i32) (local $nx i32) (local $ny i32) (local $nz i32) (local $sz i32) (local $nx8 i32) (local $sz8 i32)
  (local $i i32) (local $j i32) (local $k i32) (local $lo i32) (local $hi i32)
  (local $c i32) (local $c8 i32) (local $fx i32) (local $fy i32) (local $p i32)
  (local $was i32) (local $now i32) (local $st i32) (local $ef i32) (local $eu i32)
  (local $otop i32) (local $open i32) (local $sup i32)
  (local $qv i64) (local $amt i64)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $pamb f64) (local $g f64) (local $gzk f64)
  (local $c2max f64) (local $pmx f64) (local $smax f64)
  (local $w0 f64) (local $m f64) (local $ua f64) (local $ub f64) (local $va f64) (local $vb f64)
  (local $wa f64) (local $wb f64) (local $kin f64) (local $e0 f64) (local $v f64) (local $pv f64) (local $p0 f64)
  (local $div f64) (local $c2 f64) (local $cs f64) (local $qvis f64) (local $qs f64) (local $um f64)
  (local $sg f64) (local $du f64) (local $t f64)
  (local.set $o (global.get $FW5))
  (local.set $nx (i32.load offset=12 (local.get $o)))
  (local.set $ny (i32.load offset=16 (local.get $o)))
  (local.set $nz (i32.load offset=20 (local.get $o)))
  (local.set $sz (i32.load offset=28 (local.get $o)))
  (local.set $nx8 (i32.shl (local.get $nx) (i32.const 3)))
  (local.set $sz8 (i32.shl (local.get $sz) (i32.const 3)))
  (local.set $dx (f64.load offset=48 (local.get $o)))
  (local.set $dy (f64.load offset=56 (local.get $o)))
  (local.set $dz (f64.load offset=64 (local.get $o)))
  (local.set $pamb (f64.load offset=72 (local.get $o)))
  (local.set $g (f64.load offset=80 (local.get $o)))
  (local.set $qv (i64.load offset=184 (local.get $o)))
  ;; ST0 <- ST, eight bytes at a time: the bytes past the box are 0 in both
  (call $m_copy (global.get $aST0) (global.get $aST)
    (i32.and (i32.add (i32.load offset=24 (local.get $o)) (i32.const 7)) (i32.const -8)))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then
        ;; a layer at rest: each composite is empty as the read left it, but for the medium's pressure,
        ;; which a call can have changed: P <- pamb, PL <- pamb
        (local.set $p (i32.add (local.get $c8) (local.get $sz8)))
        (block $qd (loop $ql
          (br_if $qd (i32.ge_u (local.get $c8) (local.get $p)))
          (f64.store (i32.add (global.get $aP) (local.get $c8)) (local.get $pamb))
          (f64.store (i32.add (global.get $aPL) (local.get $c8)) (local.get $pamb))
          (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
          (br $ql)))
        (local.set $c (i32.add (local.get $c) (local.get $sz)))
        (local.set $fx
          (i32.add (local.get $fx) (i32.add (local.get $sz8) (i32.shl (local.get $ny) (i32.const 3)))))
        (local.set $fy (i32.add (local.get $fy) (i32.add (local.get $sz8) (local.get $nx8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
    (local.set $lo (i32.ne (local.get $k) (i32.const 0)))
    (local.set $hi (i32.lt_u (local.get $k) (i32.sub (local.get $nz) (i32.const 1))))
    (local.set $gzk (f64.load offset=304 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3)))))
    (local.set $j (i32.const 0))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $i (i32.const 0))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $i) (local.get $nx)))
        (local.set $was (i32.load8_u (i32.add (global.get $aST) (local.get $c))))
        (local.set $now (local.get $was))
        (local.set $w0 (select (f64.const 0.5) (f64.const 1) (i32.eq (local.get $was) (i32.const 2))))
        (if (i32.eqz (i64.gt_s (i64.load (i32.add (global.get $aM) (local.get $c8))) (i64.const 1048576)))
          (then
            ;; empty. A full composite found empty gives back the medium's term it was counted with
            (if (i32.eq (local.get $was) (i32.const 2))
              (then (call $f_add (i32.const 15) (local.get $qv))))  ;; lostE += QV
            (i32.store8 (i32.add (global.get $aST) (local.get $c)) (i32.const 0))
            (i32.store8 (i32.add (global.get $aSET) (local.get $c)) (i32.const 0))
            (i32.store8 (i32.add (global.get $aICE) (local.get $c)) (i32.const 0))
            (f64.store (i32.add (global.get $aP) (local.get $c8)) (local.get $pamb))
            (f64.store (i32.add (global.get $aPL) (local.get $c8)) (local.get $pamb))
            (f64.store (i32.add (global.get $aQ) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aPHI) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aVW) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aFV) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aFL) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aFI) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aXL) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aXH) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aXV) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aXI) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aML) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aMH) (local.get $c8)) (f64.const 0))
            (i32.store8 (i32.add (global.get $aLPH) (local.get $c)) (i32.const 255))
            (local.set $now (i32.const 0)))
          (else
            (local.set $m
              (f64.mul (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $c8))))
                (f64.const 0x1p-40)))
            (local.set $ua (f64.load (i32.add (global.get $aUX) (local.get $fx))))
            (local.set $ub (f64.load offset=8 (i32.add (global.get $aUX) (local.get $fx))))
            (local.set $va (f64.load (i32.add (global.get $aUY) (local.get $fy))))
            (local.set $vb (f64.load (i32.add (i32.add (global.get $aUY) (local.get $fy)) (local.get $nx8))))
            (local.set $wa (f64.load (i32.add (global.get $aUZ) (local.get $c8))))
            (local.set $wb (f64.load (i32.add (i32.add (global.get $aUZ) (local.get $c8)) (local.get $sz8))))
            ;; K = 0.25 m (ua ua + ub ub) + 0.25 m (va va + vb vb) + 0.5 m (w0 wa wa + (1.0 - w0) wb wb)
            (local.set $kin
              (f64.add
                (f64.add
                  (f64.mul (f64.mul (f64.const 0.25) (local.get $m))
                    (f64.add (f64.mul (local.get $ua) (local.get $ua)) (f64.mul (local.get $ub) (local.get $ub))))
                  (f64.mul (f64.mul (f64.const 0.25) (local.get $m))
                    (f64.add (f64.mul (local.get $va) (local.get $va)) (f64.mul (local.get $vb) (local.get $vb)))))
                (f64.mul (f64.mul (f64.const 0.5) (local.get $m))
                  (f64.add
                    (f64.mul (f64.mul (local.get $w0) (local.get $wa)) (local.get $wa))
                    (f64.mul (f64.mul (f64.sub (f64.const 1) (local.get $w0)) (local.get $wb))
                      (local.get $wb))))))
            ;; e0 = (E R18 - K)/m - GZ[k];  v = 1.0/m;  pv = pamb v;  KS <- K/m
            (local.set $e0
              (f64.sub
                (f64.div
                  (f64.sub
                    (f64.mul (f64.convert_i64_s (i64.load (i32.add (global.get $aE) (local.get $c8))))
                      (f64.const 0x1p-18))
                    (local.get $kin))
                  (local.get $m))
                (local.get $gzk)))
            (local.set $v (f64.div (f64.const 1) (local.get $m)))
            (local.set $pv (f64.mul (local.get $pamb) (local.get $v)))
            (f64.store (i32.add (global.get $aKS) (local.get $c8)) (f64.div (local.get $kin) (local.get $m)))
            ;; st: -1 off the sheet, 1 shared, 2 full
            (local.set $st (i32.const -1))
            (local.set $ef (i32.const -1))
            (local.set $eu (i32.const -1))
            (if (i32.eq (local.get $was) (i32.const 2))
              (then
                ;; it was full. openTop: the top layer, or nothing above, or water in flight or a thin layer above
                (local.set $otop (i32.const 1))
                (if (local.get $hi)
                  (then
                    (local.set $p
                      (i32.load8_u (i32.add (i32.add (global.get $aST) (local.get $c)) (local.get $sz))))
                    (local.set $otop
                      (i32.or (i32.eqz (local.get $p))
                        (i32.and (i32.eq (local.get $p) (i32.const 1))
                          (i32.or
                            (i32.eqz
                              (i32.load8_u (i32.add (i32.add (global.get $aSET) (local.get $c)) (local.get $sz))))
                            (f64.lt
                              (f64.load (i32.add (i32.add (global.get $aPHI) (local.get $c8)) (local.get $sz8)))
                              (f64.const 0.02))))))))
                ;; open: openTop, or the composite below is not full, or a level neighbour was not full
                (local.set $open (local.get $otop))
                (if (local.get $lo)
                  (then
                    (local.set $open
                      (i32.or (local.get $open)
                        (i32.ne
                          (i32.load8_u (i32.sub (i32.add (global.get $aST) (local.get $c)) (local.get $sz)))
                          (i32.const 2))))))
                (if (local.get $i)
                  (then
                    (local.set $open
                      (i32.or (local.get $open)
                        (i32.ne
                          (i32.load8_u (i32.sub (i32.add (global.get $aST0) (local.get $c)) (i32.const 1)))
                          (i32.const 2))))))
                (if (i32.lt_u (local.get $i) (i32.sub (local.get $nx) (i32.const 1)))
                  (then
                    (local.set $open
                      (i32.or (local.get $open)
                        (i32.ne
                          (i32.load8_u offset=1 (i32.add (global.get $aST0) (local.get $c)))
                          (i32.const 2))))))
                (if (local.get $j)
                  (then
                    (local.set $open
                      (i32.or (local.get $open)
                        (i32.ne
                          (i32.load8_u (i32.sub (i32.add (global.get $aST0) (local.get $c)) (local.get $nx)))
                          (i32.const 2))))))
                (if (i32.lt_u (local.get $j) (i32.sub (local.get $ny) (i32.const 1)))
                  (then
                    (local.set $open
                      (i32.or (local.get $open)
                        (i32.ne
                          (i32.load8_u (i32.add (i32.add (global.get $aST0) (local.get $c)) (local.get $nx)))
                          (i32.const 2))))))
                (local.set $ef
                  (call $f_rvu (local.get $v) (local.get $e0)
                    (i32.load (i32.add (global.get $aELV) (i32.shl (local.get $c) (i32.const 2))))))
                (local.set $p0
                  (if (result f64) (i32.ge_s (local.get $ef) (i32.const 0))
                    (then (f64.load offset=160 (global.get $PH5)))  ;; OUT[1]
                    (else (local.get $pamb))))
                (if (i32.and (i32.ge_s (local.get $ef) (i32.const 0))
                      (i32.or (f64.ge (local.get $p0) (local.get $pamb)) (i32.eqz (local.get $open))))
                  (then (local.set $st (i32.const 2)))
                  (else
                    ;; under the medium's pressure and open: does its water at pamb take less than its volume?
                    (local.set $eu
                      (call $f_rph (f64.add (local.get $e0) (local.get $pv))
                        (i32.load (i32.add (global.get $aELP) (i32.shl (local.get $c) (i32.const 2))))))
                    (if (i32.and (i32.ge_s (local.get $eu) (i32.const 0))
                          (f64.lt (f64.load offset=168 (global.get $PH5))  ;; OUT[2]
                            ;; all of it under the surface's own top, or where its own push lies under 0.98 of the
                            ;; medium's by more than LACK, 1,013,250 Pa; nine tenths of it elsewhere
                            (select (local.get $v) (f64.mul (f64.const 0.9) (local.get $v))
                              (i32.or (local.get $otop)
                                (f64.lt (local.get $p0) (f64.sub (f64.mul (f64.const 0.98) (local.get $pamb))
                                  (f64.const 1013250)))))))
                      (then
                        ;; shared: the medium's term it was counted with comes into its energy
                        (local.set $st (i32.const 1))
                        (local.set $p (i32.add (global.get $aE) (local.get $c8)))
                        (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $qv))))
                      (else
                        (if (i32.ge_s (local.get $ef) (i32.const 0))
                          (then
                            (local.set $ef (call $f_rvu (local.get $v) (local.get $e0) (local.get $ef)))
                            (local.set $st (i32.const 2)))))))))
              (else
                ;; it was not full
                (local.set $eu
                  (call $f_rph (local.get $e0)
                    (i32.load (i32.add (global.get $aELP) (i32.shl (local.get $c) (i32.const 2))))))
                (if (i32.and (i32.ge_s (local.get $eu) (i32.const 0))
                      (f64.lt (f64.load offset=168 (global.get $PH5)) (local.get $v)))  ;; OUT[2] < v
                  (then (local.set $st (i32.const 1)))
                  (else
                    (local.set $ef
                      (call $f_rvu (local.get $v) (f64.sub (local.get $e0) (local.get $pv))
                        (i32.load (i32.add (global.get $aELV) (i32.shl (local.get $c) (i32.const 2))))))
                    (if (i32.ge_s (local.get $ef) (i32.const 0))
                      (then
                        ;; full: the medium's term leaves its energy
                        (local.set $st (i32.const 2))
                        (local.set $p (i32.add (global.get $aE) (local.get $c8)))
                        (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $qv)))))))))
            (if (i32.lt_s (local.get $st) (i32.const 0))
              (then
                ;; off the sheet
                (i64.store offset=200 (local.get $o) (i64.add (i64.load offset=200 (local.get $o)) (i64.const 1)))
                (i32.store offset=44 (local.get $o) (local.get $c))  ;; offc
                ;; it was not full: it stands under the medium's pressure, which a call can have moved
                (if (i32.ne (local.get $was) (i32.const 2))
                  (then
                    (f64.store (i32.add (global.get $aP) (local.get $c8)) (local.get $pamb))
                    (f64.store (i32.add (global.get $aPT) (local.get $c8)) (local.get $pamb))
                    (f64.store (i32.add (global.get $aPL) (local.get $c8)) (local.get $pamb)))))
              (else
                (local.set $c2 (call $p_c2))
                (f64.store (i32.add (global.get $BW5) (local.get $c8)) (local.get $c2))  ;; the beat's C2
                (if (f64.gt (local.get $c2) (local.get $c2max)) (then (local.set $c2max (local.get $c2))))
                (local.set $cs
                  (if (result f64) (f64.gt (local.get $c2) (f64.const 0))
                    (then (f64.sqrt (local.get $c2)))
                    (else (f64.const 0))))
                ;; um: the greatest speed on the composite's six faces
                (local.set $um (f64.abs (local.get $ua)))
                (local.set $t (f64.abs (local.get $ub)))
                (if (f64.gt (local.get $t) (local.get $um)) (then (local.set $um (local.get $t))))
                (local.set $t (f64.abs (local.get $va)))
                (if (f64.gt (local.get $t) (local.get $um)) (then (local.set $um (local.get $t))))
                (local.set $t (f64.abs (local.get $vb)))
                (if (f64.gt (local.get $t) (local.get $um)) (then (local.set $um (local.get $t))))
                (local.set $t (f64.abs (local.get $wa)))
                (if (f64.gt (local.get $t) (local.get $um)) (then (local.set $um (local.get $t))))
                (local.set $t (f64.abs (local.get $wb)))
                (if (f64.gt (local.get $t) (local.get $um)) (then (local.set $um (local.get $t))))
                (if (i32.eq (local.get $st) (i32.const 2))
                  (then
                    ;; full. div = (ub - ua)/dx + (vb - va)/dy + (wb - wa)/dz
                    (local.set $div
                      (f64.add
                        (f64.add
                          (f64.div (f64.sub (local.get $ub) (local.get $ua)) (local.get $dx))
                          (f64.div (f64.sub (local.get $vb) (local.get $va)) (local.get $dy)))
                        (f64.div (f64.sub (local.get $wb) (local.get $wa)) (local.get $dz))))
                    (local.set $t (f64.load offset=160 (global.get $PH5)))  ;; OUT[1], the pressure read
                    (if (f64.gt (local.get $t) (local.get $pmx)) (then (local.set $pmx (local.get $t))))
                    ;; the squeeze term: where div < 0, du = -div dx, q = m du (cq du + cl cs), Qs = cl cs - cq div dx
                    (local.set $qvis (f64.const 0))
                    (local.set $qs (f64.const 0))
                    (if (f64.lt (local.get $div) (f64.const 0))
                      (then
                        (local.set $du (f64.mul (f64.neg (local.get $div)) (local.get $dx)))
                        (local.set $qvis
                          (f64.mul (f64.mul (local.get $m) (local.get $du))
                            (f64.add (f64.mul (f64.const 2) (local.get $du))
                              (f64.mul (f64.const 0.3) (local.get $cs)))))
                        (local.set $qs
                          (f64.sub (f64.mul (f64.const 0.3) (local.get $cs))
                            (f64.mul (f64.mul (f64.const 2) (local.get $div)) (local.get $dx))))))
                    ;; sg = Qs + sqrt(Qs Qs + (c2 > 0 ? c2 : 0.0)) + um
                    (local.set $sg
                      (f64.add
                        (f64.add (local.get $qs)
                          (f64.sqrt
                            (f64.add (f64.mul (local.get $qs) (local.get $qs))
                              (select (local.get $c2) (f64.const 0) (f64.gt (local.get $c2) (f64.const 0))))))
                        (local.get $um)))
                    (if (f64.gt (local.get $sg) (local.get $smax)) (then (local.set $smax (local.get $sg))))
                    (i32.store (i32.add (global.get $aELV) (i32.shl (local.get $c) (i32.const 2))) (local.get $ef))
                    (i32.store8 (i32.add (global.get $aST) (local.get $c)) (i32.const 2))
                    (i32.store8 (i32.add (global.get $aSET) (local.get $c)) (i32.const 0))
                    (f64.store (i32.add (global.get $aT) (local.get $c8)) (f64.load offset=152 (global.get $PH5)))
                    (f64.store (i32.add (global.get $aPT) (local.get $c8)) (local.get $t))
                    (local.set $t (f64.add (local.get $t) (local.get $qvis)))
                    (f64.store (i32.add (global.get $aP) (local.get $c8)) (local.get $t))
                    (f64.store (i32.add (global.get $aPL) (local.get $c8)) (local.get $t))
                    (f64.store (i32.add (global.get $aQ) (local.get $c8)) (local.get $t))
                    (f64.store (i32.add (global.get $aVS) (local.get $c8)) (local.get $v))
                    (f64.store (i32.add (global.get $aPHI) (local.get $c8)) (f64.const 1))
                    (f64.store (i32.add (global.get $aVW) (local.get $c8)) (f64.const 1))
                    (call $f_phases (local.get $c) (local.get $ef) (local.get $v))
                    (f64.store (i32.add (global.get $aML) (local.get $c8))
                      (f64.mul (f64.load (i32.add (global.get $aXL) (local.get $c8))) (local.get $m)))
                    (f64.store (i32.add (global.get $aMH) (local.get $c8))
                      (f64.mul (f64.load (i32.add (global.get $aXH) (local.get $c8))) (local.get $m)))
                    (local.set $now (i32.const 2)))
                  (else
                    ;; shared. sg = (c2 > 0 ? sqrt(c2) : 0.0) + um
                    (local.set $sg (f64.add (local.get $cs) (local.get $um)))
                    (if (f64.gt (local.get $sg) (local.get $smax)) (then (local.set $smax (local.get $sg))))
                    (i32.store (i32.add (global.get $aELP) (i32.shl (local.get $c) (i32.const 2))) (local.get $eu))
                    (i32.store8 (i32.add (global.get $aST) (local.get $c)) (i32.const 1))
                    (f64.store (i32.add (global.get $aT) (local.get $c8)) (f64.load offset=152 (global.get $PH5)))
                    (local.set $t (f64.load offset=168 (global.get $PH5)))  ;; OUT[2], the water's own volume
                    (f64.store (i32.add (global.get $aVS) (local.get $c8)) (local.get $t))
                    ;; PHI <- the share of the composite the water fills, at most 1.0;  VW <- OUT[2] m
                    (local.set $du (f64.div (local.get $t) (local.get $v)))
                    (local.set $du (select (local.get $du) (f64.const 1) (f64.lt (local.get $du) (f64.const 1))))
                    (f64.store (i32.add (global.get $aPHI) (local.get $c8)) (local.get $du))
                    (f64.store (i32.add (global.get $aVW) (local.get $c8)) (f64.mul (local.get $t) (local.get $m)))
                    (call $f_phases (local.get $c) (local.get $eu) (local.get $v))
                    (f64.store (i32.add (global.get $aML) (local.get $c8))
                      (f64.mul (f64.load (i32.add (global.get $aXL) (local.get $c8))) (local.get $m)))
                    (f64.store (i32.add (global.get $aMH) (local.get $c8))
                      (f64.mul (f64.load (i32.add (global.get $aXH) (local.get $c8))) (local.get $m)))
                    ;; settled: there is a pull, and the floor or a full composite under it
                    (local.set $sup (i32.const 0))
                    (if (f64.gt (local.get $g) (f64.const 0))
                      (then
                        (local.set $sup (i32.const 1))
                        (if (local.get $lo)
                          (then
                            (local.set $sup
                              (i32.eq
                                (i32.load8_u (i32.sub (i32.add (global.get $aST) (local.get $c)) (local.get $sz)))
                                (i32.const 2)))))))
                    (i32.store8 (i32.add (global.get $aSET) (local.get $c)) (local.get $sup))
                    (f64.store (i32.add (global.get $aP) (local.get $c8)) (local.get $pamb))
                    (f64.store (i32.add (global.get $aPT) (local.get $c8)) (local.get $pamb))
                    (f64.store (i32.add (global.get $aQ) (local.get $c8)) (f64.const 0))
                    ;; PL <- settled ? pamb + 0.5 g PHI m dz : pamb, the level pressure with half its weight
                    (f64.store (i32.add (global.get $aPL) (local.get $c8))
                      (if (result f64) (local.get $sup)
                        (then
                          (f64.add (local.get $pamb)
                            (f64.mul
                              (f64.mul
                                (f64.mul (f64.mul (f64.const 0.5) (local.get $g)) (local.get $du))
                                (local.get $m))
                              (local.get $dz))))
                        (else (local.get $pamb))))
                    (local.set $now (i32.const 1))))))))
        ;; the share moves: a composite's upper half joins or leaves its lower z face
        (if (i32.ne (i32.eq (local.get $now) (i32.const 2)) (i32.eq (local.get $was) (i32.const 2)))
          (then
            (if (i32.eq (local.get $now) (i32.const 2))
              (then
                ;; now full: half its mass moves from the lower face to the upper, at the lower face's speed
                (local.set $amt (i64.const 0))
                (if (local.get $lo)
                  (then
                    (local.set $amt
                      (call $f_n
                        (f64.mul
                          (f64.mul
                            (f64.mul (f64.const 0.5)
                              (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $c8)))))
                            (f64.load (i32.add (global.get $aUZ) (local.get $c8))))
                          (f64.const 0x1p-10))))
                    (local.set $p (i32.add (global.get $aPZ) (local.get $c8)))
                    (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $amt)))))
                (if (local.get $hi)
                  (then
                    (local.set $p (i32.add (i32.add (global.get $aPZ) (local.get $c8)) (local.get $sz8)))
                    (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $amt))))
                  (else (call $f_add (i32.const 25) (local.get $amt)))))  ;; aw[2]
              (else
                ;; no longer full: half its mass moves from the upper face to the lower, at the upper's speed
                (local.set $amt (i64.const 0))
                (if (local.get $hi)
                  (then
                    (local.set $amt
                      (call $f_n
                        (f64.mul
                          (f64.mul
                            (f64.mul (f64.const 0.5)
                              (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $c8)))))
                            (f64.load (i32.add (i32.add (global.get $aUZ) (local.get $c8)) (local.get $sz8))))
                          (f64.const 0x1p-10))))
                    (local.set $p (i32.add (i32.add (global.get $aPZ) (local.get $c8)) (local.get $sz8)))
                    (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $amt)))))
                (if (local.get $lo)
                  (then
                    (local.set $p (i32.add (global.get $aPZ) (local.get $c8)))
                    (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $amt))))
                  (else (call $f_add (i32.const 25) (local.get $amt))))))))  ;; aw[2]
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
        (local.set $fy (i32.add (local.get $fy) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $il)))
      (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))
  (f64.store offset=168 (local.get $o) (local.get $c2max))
  (f64.store offset=160 (local.get $o) (local.get $smax))  ;; sig
  (f64.store offset=176 (local.get $o) (local.get $pmx)))  ;; pmax

;; ---------------------------------------------------------------------------------------------
;; the kick (B7)

;; $f_thin(tp, pa, ib, ia): a face that takes no kick gives account tp its momentum and the two impulses that
;; pressed on it, each on its own, and holds no momentum. pa: the address of its momentum.
(func $f_thin (param $tp i32) (param $pa i32) (param $ib i64) (param $ia i64)
  (call $f_add (local.get $tp) (i64.load (local.get $pa)))
  (call $f_add (local.get $tp) (local.get $ib))
  (call $f_add (local.get $tp) (i64.sub (i64.const 0) (local.get $ia)))
  (i64.store (local.get $pa) (i64.const 0)))

;; $f_klevel(n, f8, b8, a8, dt, dta, ga): the kick of a level face, along x (n = 0) or y (n = 1). f8, b8, a8:
;; the byte offsets of the face, of the composite below it and of the one above. dta: dt over the spacing
;; along the axis; ga: the push along it. The face takes the two impulses and the push's, J = I[b] - I[a] + G;
;; the kinetic energy that makes, less the push's work, comes out of the two composites' energies with the
;; work each does on the other, so the energy's ledger closes: E[b] += Xb, E[a] += Xg - cr - Xb.
(func $f_klevel (param $n i32) (param $f8 i32) (param $b8 i32) (param $a8 i32)
  (param $dt f64) (param $dta f64) (param $ga f64)
  (local $pa i32) (local $tp i32) (local $p i32)
  (local $ib i64) (local $ia i64) (local $pa0 i64) (local $cr i64) (local $ncr i64)
  (local $xb i64) (local $gi i64) (local $jn i64) (local $xg i64)
  (local $mb f64) (local $mc f64) (local $hb f64) (local $m f64) (local $u0 f64) (local $jj f64)
  (local $um f64) (local $dk f64) (local $dkg f64) (local $w f64) (local $h f64) (local $qb f64) (local $qa f64)
  (local.set $tp (i32.add (i32.const 29) (local.get $n)))  ;; tp[n]
  (local.set $pa (i32.add (select (global.get $aPY) (global.get $aPX) (local.get $n)) (local.get $f8)))
  (local.set $p (select (global.get $aIY) (global.get $aIX) (local.get $n)))
  (local.set $ib (i64.load (i32.add (local.get $p) (local.get $b8))))
  (local.set $ia (i64.load (i32.add (local.get $p) (local.get $a8))))
  (local.set $pa0 (i64.load (local.get $pa)))
  (local.set $mb (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $b8)))))
  ;; mc = 0.5 (M[b] + M[a])
  (local.set $mc
    (f64.mul (f64.const 0.5)
      (f64.add (local.get $mb) (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $a8)))))))
  (if (i32.eqz (f64.gt (local.get $mc) (f64.const 0)))
    (then
      (call $f_thin (local.get $tp) (local.get $pa) (local.get $ib) (local.get $ia))
      (return)))
  (local.set $hb (f64.div (f64.mul (f64.const 0.5) (local.get $mb)) (local.get $mc)))
  (local.set $cr
    (i64.load (i32.add (select (global.get $aCRY) (global.get $aCRX) (local.get $n)) (local.get $f8))))
  (local.set $ncr (i64.sub (i64.const 0) (local.get $cr)))
  (if (i32.or (i32.eqz (f64.gt (local.get $mc) (f64.const 1048576))) (i32.load offset=36 (global.get $FW5)))
    (then
      ;; a thin face, or a held one (hold): no kick; the medium's term is shared by the two masses
      (call $f_thin (local.get $tp) (local.get $pa) (local.get $ib) (local.get $ia))
      (local.set $xb (call $f_n (f64.mul (local.get $hb) (f64.convert_i64_s (local.get $ncr)))))
      (local.set $p (i32.add (global.get $aE) (local.get $b8)))
      (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $xb)))
      (local.set $p (i32.add (global.get $aE) (local.get $a8)))
      (i64.store (local.get $p)
        (i64.add (i64.load (local.get $p)) (i64.sub (local.get $ncr) (local.get $xb))))
      (call $f_add (i32.const 3) (local.get $ncr))  ;; flow
      (return)))
  (local.set $m (f64.mul (local.get $mc) (f64.const 0x1p-40)))
  ;; G = N(dt ga m S30);  J = I[b] - I[a] + G;  u0 = PA R30/m;  PA += J;  gp[n] += G
  (local.set $gi
    (call $f_n
      (f64.mul (f64.mul (f64.mul (local.get $dt) (local.get $ga)) (local.get $m)) (f64.const 1073741824))))
  (local.set $jn (i64.add (i64.sub (local.get $ib) (local.get $ia)) (local.get $gi)))
  (local.set $u0
    (f64.div (f64.mul (f64.convert_i64_s (local.get $pa0)) (f64.const 0x1p-30)) (local.get $m)))
  (i64.store (local.get $pa) (i64.add (local.get $pa0) (local.get $jn)))
  (call $f_add (i32.add (i32.const 26) (local.get $n)) (local.get $gi))  ;; gp[n]
  ;; jj = J R30;  um = u0 + 0.5 jj/m;  dK = um jj;  dKg = um (G R30);  w = um dta WV
  (local.set $jj (f64.mul (f64.convert_i64_s (local.get $jn)) (f64.const 0x1p-30)))
  (local.set $um
    (f64.add (local.get $u0) (f64.div (f64.mul (f64.const 0.5) (local.get $jj)) (local.get $m))))
  (local.set $dk (f64.mul (local.get $um) (local.get $jj)))
  (local.set $dkg (f64.mul (local.get $um) (f64.mul (f64.convert_i64_s (local.get $gi)) (f64.const 0x1p-30))))
  (local.set $w
    (f64.mul (f64.mul (local.get $um) (local.get $dta))
      (f64.load (i32.add (select (global.get $aWVY) (global.get $aWVX) (local.get $n)) (local.get $f8)))))
  (local.set $qb (f64.load (i32.add (global.get $aQ) (local.get $b8))))
  (local.set $qa (f64.load (i32.add (global.get $aQ) (local.get $a8))))
  ;; H = -(dK - dKg - (Q[b] - Q[a]) w) - cr R18
  (local.set $h
    (f64.sub
      (f64.neg
        (f64.sub (f64.sub (local.get $dk) (local.get $dkg))
          (f64.mul (f64.sub (local.get $qb) (local.get $qa)) (local.get $w))))
      (f64.mul (f64.convert_i64_s (local.get $cr)) (f64.const 0x1p-18))))
  ;; Xg = N(dKg S18);  Xb = N((hb (dK + H) - Q[b] w) S18)
  (local.set $xg (call $f_n (f64.mul (local.get $dkg) (f64.const 262144))))
  (local.set $xb
    (call $f_n
      (f64.mul
        (f64.sub (f64.mul (local.get $hb) (f64.add (local.get $dk) (local.get $h)))
          (f64.mul (local.get $qb) (local.get $w)))
        (f64.const 262144))))
  (local.set $p (i32.add (global.get $aE) (local.get $b8)))
  (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $xb)))
  (local.set $p (i32.add (global.get $aE) (local.get $a8)))
  (i64.store (local.get $p)
    (i64.add (i64.load (local.get $p))
      (i64.sub (i64.sub (local.get $xg) (local.get $cr)) (local.get $xb))))
  (call $f_add (i32.const 4) (local.get $xg))  ;; ext
  (call $f_add (i32.const 3) (local.get $ncr)))  ;; flow

;; $f_kz(c, c8, dt, dtz): the kick of the z face f = c between b = c - SZ and a = c. The mass that rides the
;; face is the upper share of b and the lower share of a; the pull takes G from it; where damp is not 0
;; (f_settle) the face then loses that share of its momentum, booked to dp, and its energy to dampE.
(func $f_kz (param $c i32) (param $c8 i32) (param $dt f64) (param $dtz f64)
  (local $o i32) (local $b8 i32) (local $pa i32) (local $p i32)
  (local $ib i64) (local $ia i64) (local $p0 i64) (local $cr i64) (local $ncr i64)
  (local $xb i64) (local $gi i64) (local $jn i64) (local $q0 i64) (local $q1 i64) (local $xd i64) (local $xbd i64)
  (local $mb f64) (local $ma f64) (local $mbc f64) (local $mc f64) (local $mt f64) (local $hb f64) (local $m f64)
  (local $u0 f64) (local $jj f64) (local $um f64) (local $dk f64) (local $sb f64) (local $w f64) (local $h f64)
  (local $qb f64) (local $qa f64) (local $damp f64) (local $a0 f64) (local $a1 f64) (local $dkd f64)
  (local.set $o (global.get $FW5))
  (local.set $b8 (i32.sub (local.get $c8) (i32.shl (i32.load offset=28 (local.get $o)) (i32.const 3))))
  (local.set $pa (i32.add (global.get $aPZ) (local.get $c8)))
  (local.set $mb (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $b8)))))
  (local.set $ma (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $c8)))))
  ;; mbc = (1.0 - wd(b)) M[b];  mc = mbc + wd(a) M[a];  mt = M[b] + M[a]
  (local.set $mbc
    (f64.mul
      (f64.sub (f64.const 1) (call $f_wd (i32.sub (local.get $c) (i32.load offset=28 (local.get $o)))))
      (local.get $mb)))
  (local.set $mc (f64.add (local.get $mbc) (f64.mul (call $f_wd (local.get $c)) (local.get $ma))))
  (local.set $mt (f64.add (local.get $mb) (local.get $ma)))
  (local.set $ib (i64.load (i32.add (global.get $aIZ) (local.get $b8))))
  (local.set $ia (i64.load (i32.add (global.get $aIZ) (local.get $c8))))
  (local.set $p0 (i64.load (local.get $pa)))
  (if (i32.eqz (f64.gt (local.get $mt) (f64.const 0)))
    (then
      (call $f_thin (i32.const 31) (local.get $pa) (local.get $ib) (local.get $ia))  ;; tp[2]
      (return)))
  (local.set $hb (f64.div (local.get $mb) (local.get $mt)))
  (local.set $cr (i64.load (i32.add (global.get $aCRZ) (local.get $c8))))
  (local.set $ncr (i64.sub (i64.const 0) (local.get $cr)))
  (if (i32.eqz (f64.gt (local.get $mc) (f64.const 1048576)))
    (then
      ;; a thin face: no kick; the medium's term is shared by the two masses
      (call $f_thin (i32.const 31) (local.get $pa) (local.get $ib) (local.get $ia))
      (local.set $xb (call $f_n (f64.mul (local.get $hb) (f64.convert_i64_s (local.get $ncr)))))
      (local.set $p (i32.add (global.get $aE) (local.get $b8)))
      (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $xb)))
      (local.set $p (i32.add (global.get $aE) (local.get $c8)))
      (i64.store (local.get $p)
        (i64.add (i64.load (local.get $p)) (i64.sub (local.get $ncr) (local.get $xb))))
      (call $f_add (i32.const 3) (local.get $ncr))  ;; flow
      (return)))
  (local.set $m (f64.mul (local.get $mc) (f64.const 0x1p-40)))
  ;; G = N(dt g m S30);  J = IZ[b] - IZ[a] - G;  u0 = PZ R30/m;  PZ += J;  gp[2] += -G
  (local.set $gi
    (call $f_n
      (f64.mul
        (f64.mul (f64.mul (local.get $dt) (f64.load offset=80 (local.get $o))) (local.get $m))
        (f64.const 1073741824))))
  (local.set $jn (i64.sub (i64.sub (local.get $ib) (local.get $ia)) (local.get $gi)))
  (local.set $u0
    (f64.div (f64.mul (f64.convert_i64_s (local.get $p0)) (f64.const 0x1p-30)) (local.get $m)))
  (i64.store (local.get $pa) (i64.add (local.get $p0) (local.get $jn)))
  (call $f_add (i32.const 28) (i64.sub (i64.const 0) (local.get $gi)))  ;; gp[2]
  ;; jj = J R30;  um = u0 + 0.5 jj/m;  dK = um jj;  sb = mbc/mc;  w = um dtz WVZ
  (local.set $jj (f64.mul (f64.convert_i64_s (local.get $jn)) (f64.const 0x1p-30)))
  (local.set $um
    (f64.add (local.get $u0) (f64.div (f64.mul (f64.const 0.5) (local.get $jj)) (local.get $m))))
  (local.set $dk (f64.mul (local.get $um) (local.get $jj)))
  (local.set $sb (f64.div (local.get $mbc) (local.get $mc)))
  (local.set $w
    (f64.mul (f64.mul (local.get $um) (local.get $dtz))
      (f64.load (i32.add (global.get $aWVZ) (local.get $c8)))))
  (local.set $qb (f64.load (i32.add (global.get $aQ) (local.get $b8))))
  (local.set $qa (f64.load (i32.add (global.get $aQ) (local.get $c8))))
  ;; H = -(dK - (Q[b] - Q[a]) w) - cr R18;  Xb = N((sb dK - Q[b] w + hb H) S18)
  (local.set $h
    (f64.sub
      (f64.neg
        (f64.sub (local.get $dk) (f64.mul (f64.sub (local.get $qb) (local.get $qa)) (local.get $w))))
      (f64.mul (f64.convert_i64_s (local.get $cr)) (f64.const 0x1p-18))))
  (local.set $xb
    (call $f_n
      (f64.mul
        (f64.add
          (f64.sub (f64.mul (local.get $sb) (local.get $dk)) (f64.mul (local.get $qb) (local.get $w)))
          (f64.mul (local.get $hb) (local.get $h)))
        (f64.const 262144))))
  (local.set $p (i32.add (global.get $aE) (local.get $b8)))
  (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $xb)))
  (local.set $p (i32.add (global.get $aE) (local.get $c8)))
  (i64.store (local.get $p)
    (i64.add (i64.load (local.get $p)) (i64.sub (local.get $ncr) (local.get $xb))))
  (call $f_add (i32.const 3) (local.get $ncr))  ;; flow
  (local.set $damp (f64.load offset=128 (local.get $o)))
  (if (f64.ne (local.get $damp) (f64.const 0))
    (then
      ;; p1 = N(p0 (1.0 - damp));  dp += p0 - p1;  dKd = 0.5 (a1 a1 - a0 a0)/m, shared by sb
      (local.set $q0 (i64.load (local.get $pa)))
      (local.set $q1
        (call $f_n (f64.mul (f64.convert_i64_s (local.get $q0)) (f64.sub (f64.const 1) (local.get $damp)))))
      (i64.store (local.get $pa) (local.get $q1))
      (call $f_add (i32.const 32) (i64.sub (local.get $q0) (local.get $q1)))  ;; dp
      (local.set $a0 (f64.mul (f64.convert_i64_s (local.get $q0)) (f64.const 0x1p-30)))
      (local.set $a1 (f64.mul (f64.convert_i64_s (local.get $q1)) (f64.const 0x1p-30)))
      (local.set $dkd
        (f64.div
          (f64.mul (f64.const 0.5)
            (f64.sub (f64.mul (local.get $a1) (local.get $a1)) (f64.mul (local.get $a0) (local.get $a0))))
          (local.get $m)))
      (local.set $xd (call $f_n (f64.mul (local.get $dkd) (f64.const 262144))))
      (local.set $xbd (call $f_n (f64.mul (f64.mul (local.get $sb) (local.get $dkd)) (f64.const 262144))))
      (local.set $p (i32.add (global.get $aE) (local.get $b8)))
      (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $xbd)))
      (local.set $p (i32.add (global.get $aE) (local.get $c8)))
      (i64.store (local.get $p)
        (i64.add (i64.load (local.get $p)) (i64.sub (local.get $xd) (local.get $xbd))))
      (call $f_add (i32.const 16) (local.get $xd)))))  ;; dampE

;; $f_kick(dt): pressure, the pull and the push on every face's momentum, and the work of each. A composite's
;; three impulses first (IX and IY from its level pressure, IZ from its pressure), then its three lower faces,
;; whose other composites the pass has already taken; a wall takes its composite's impulse in pw. The kick
;; reads no E and writes no M, so its faces have no order.
(func $f_kick (param $dt f64)
  (local $o i32) (local $nx i32) (local $ny i32) (local $nz i32) (local $nx8 i32) (local $sz8 i32)
  (local $i i32) (local $j i32) (local $k i32) (local $c i32) (local $c8 i32) (local $fx i32) (local $fy i32)
  (local $dtx f64) (local $dty f64) (local $dtz f64) (local $gx f64) (local $gy f64) (local $pl f64)
  (local $ix i64) (local $iy i64) (local $iz i64)
  (local.set $o (global.get $FW5))
  (local.set $nx (i32.load offset=12 (local.get $o)))
  (local.set $ny (i32.load offset=16 (local.get $o)))
  (local.set $nz (i32.load offset=20 (local.get $o)))
  (local.set $nx8 (i32.shl (local.get $nx) (i32.const 3)))
  (local.set $sz8 (i32.shl (i32.load offset=28 (local.get $o)) (i32.const 3)))
  (local.set $dtx (f64.div (local.get $dt) (f64.load offset=48 (local.get $o))))
  (local.set $dty (f64.div (local.get $dt) (f64.load offset=56 (local.get $o))))
  (local.set $dtz (f64.div (local.get $dt) (f64.load offset=64 (local.get $o))))
  (local.set $gx (f64.load offset=88 (local.get $o)))
  (local.set $gy (f64.load offset=96 (local.get $o)))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then
        ;; a layer at rest: every composite of it presses with the medium's pressure, IX = N(dtx pamb S30)
        ;; and so on. No face of it takes a kick and the two impulses on each cancel in tp; each wall takes
        ;; the impulses of the composites that stand on it. The layer over it, where that one is not at
        ;; rest, reads this layer's IZ.
        (local.set $pl (f64.load offset=72 (local.get $o)))  ;; pamb
        (local.set $ix
          (call $f_n (f64.mul (f64.mul (local.get $dtx) (local.get $pl)) (f64.const 1073741824))))
        (local.set $iy
          (call $f_n (f64.mul (f64.mul (local.get $dty) (local.get $pl)) (f64.const 1073741824))))
        (local.set $iz
          (call $f_n (f64.mul (f64.mul (local.get $dtz) (local.get $pl)) (f64.const 1073741824))))
        (call $f_addn (i32.const 17) (local.get $ix) (local.get $ny))  ;; pw[0]
        (call $f_addn (i32.const 18) (local.get $ix) (local.get $ny))  ;; pw[1]
        (call $f_addn (i32.const 19) (local.get $iy) (local.get $nx))  ;; pw[2]
        (call $f_addn (i32.const 20) (local.get $iy) (local.get $nx))  ;; pw[3]
        (if (i32.eqz (local.get $k))
          (then (call $f_addn (i32.const 21) (local.get $iz) (i32.shr_u (local.get $sz8) (i32.const 3)))))  ;; pw[4]
        (if (i32.eq (local.get $k) (i32.sub (local.get $nz) (i32.const 1)))
          (then (call $f_addn (i32.const 22) (local.get $iz) (i32.shr_u (local.get $sz8) (i32.const 3))))  ;; pw[5]
          (else
            (if (i32.eqz
                  (i32.and (i32.shr_u (global.get $fQ) (i32.add (local.get $k) (i32.const 1))) (i32.const 1)))
              (then
                (local.set $i (i32.add (local.get $c8) (local.get $sz8)))
                (local.set $j (local.get $c8))
                (block $qd (loop $ql
                  (br_if $qd (i32.ge_u (local.get $j) (local.get $i)))
                  (i64.store (i32.add (global.get $aIZ) (local.get $j)) (local.get $iz))
                  (local.set $j (i32.add (local.get $j) (i32.const 8)))
                  (br $ql)))))))
        (local.set $c8 (i32.add (local.get $c8) (local.get $sz8)))
        (local.set $c (i32.add (local.get $c) (i32.shr_u (local.get $sz8) (i32.const 3))))
        (local.set $fx
          (i32.add (local.get $fx) (i32.add (local.get $sz8) (i32.shl (local.get $ny) (i32.const 3)))))
        (local.set $fy (i32.add (local.get $fy) (i32.add (local.get $sz8) (local.get $nx8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
    (local.set $j (i32.const 0))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $i (i32.const 0))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $i) (local.get $nx)))
        ;; IX <- N(dtx PL S30);  IY <- N(dty PL S30);  IZ <- N(dtz P S30)
        (local.set $pl (f64.load (i32.add (global.get $aPL) (local.get $c8))))
        (local.set $ix
          (call $f_n (f64.mul (f64.mul (local.get $dtx) (local.get $pl)) (f64.const 1073741824))))
        (local.set $iy
          (call $f_n (f64.mul (f64.mul (local.get $dty) (local.get $pl)) (f64.const 1073741824))))
        (local.set $iz
          (call $f_n
            (f64.mul (f64.mul (local.get $dtz) (f64.load (i32.add (global.get $aP) (local.get $c8))))
              (f64.const 1073741824))))
        (i64.store (i32.add (global.get $aIX) (local.get $c8)) (local.get $ix))
        (i64.store (i32.add (global.get $aIY) (local.get $c8)) (local.get $iy))
        (i64.store (i32.add (global.get $aIZ) (local.get $c8)) (local.get $iz))
        ;; along x
        (if (local.get $i)
          (then
            (call $f_klevel (i32.const 0) (local.get $fx) (i32.sub (local.get $c8) (i32.const 8)) (local.get $c8)
              (local.get $dt) (local.get $dtx) (local.get $gx)))
          (else (call $f_add (i32.const 17) (local.get $ix))))  ;; pw[0]
        (if (i32.eq (local.get $i) (i32.sub (local.get $nx) (i32.const 1)))
          (then (call $f_add (i32.const 18) (local.get $ix))))  ;; pw[1]
        ;; along y
        (if (local.get $j)
          (then
            (call $f_klevel (i32.const 1) (local.get $fy) (i32.sub (local.get $c8) (local.get $nx8)) (local.get $c8)
              (local.get $dt) (local.get $dty) (local.get $gy)))
          (else (call $f_add (i32.const 19) (local.get $iy))))  ;; pw[2]
        (if (i32.eq (local.get $j) (i32.sub (local.get $ny) (i32.const 1)))
          (then (call $f_add (i32.const 20) (local.get $iy))))  ;; pw[3]
        ;; along z
        (if (local.get $k)
          (then (call $f_kz (local.get $c) (local.get $c8) (local.get $dt) (local.get $dtz)))
          (else (call $f_add (i32.const 21) (local.get $iz))))  ;; pw[4]
        (if (i32.eq (local.get $k) (i32.sub (local.get $nz) (i32.const 1)))
          (then (call $f_add (i32.const 22) (local.get $iz))))  ;; pw[5]
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
        (local.set $fy (i32.add (local.get $fy) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $il)))
      (local.set $fx (i32.add (local.get $fx) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $fy (i32.add (local.get $fy) (local.get $nx8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl))))

;; ---------------------------------------------------------------------------------------------
;; the exchange (B8)

;; $f_exch(dt): for every full composite b, in the order of the index, with a = b + SZ above it. Steam rises:
;; where b's lightest phase is steam it leaves through the upper face at the speed its pressure drives, into a,
;; or through the lid at the top (a condenser returns the dense phase's enthalpy, a vent lets it out). The
;; heavy sinks: where b's lightest phase is lighter than a's heaviest, a volume dV of each trades places.
(func $f_exch (param $dt f64)
  (local $o i32) (local $nz i32) (local $sz i32) (local $sz8 i32) (local $kb i32) (local $q i32)
  (local $b i32) (local $b8 i32) (local $a i32) (local $a8 i32) (local $top i32) (local $full i32)
  (local $lid i32) (local $p i32)
  (local $dx f64) (local $dz f64) (local $g f64) (local $pamb f64) (local $dtz f64)
  (local $pb f64) (local $vv f64) (local $share f64) (local $dp f64) (local $w f64) (local $cs f64) (local $ub f64)
  (local $dm f64) (local $r f64) (local $cap f64) (local $dmr f64) (local $gzk f64) (local $ksb f64)
  (local $vl f64) (local $vh f64) (local $al f64) (local $ah f64) (local $dv f64)
  (local $dmi i64) (local $de i64) (local $dr i64) (local $mu i64) (local $md i64) (local $eu i64) (local $ed i64)
  (local.set $o (global.get $FW5))
  (local.set $nz (i32.load offset=20 (local.get $o)))
  (local.set $sz (i32.load offset=28 (local.get $o)))
  (local.set $sz8 (i32.shl (local.get $sz) (i32.const 3)))
  (local.set $lid (i32.load offset=32 (local.get $o)))
  (local.set $dx (f64.load offset=48 (local.get $o)))
  (local.set $dz (f64.load offset=64 (local.get $o)))
  (local.set $pamb (f64.load offset=72 (local.get $o)))
  (local.set $g (f64.load offset=80 (local.get $o)))
  (local.set $dtz (f64.div (local.get $dt) (local.get $dz)))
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
        (local.set $pb (f64.load (i32.add (global.get $aPT) (local.get $b8))))
        (local.set $ksb (f64.load (i32.add (global.get $aKS) (local.get $b8))))
        ;; steam rises: where LPH[b] = 0, and at the top where the lid is not sealed
        (if (i32.and (i32.eqz (i32.load8_u (i32.add (global.get $aLPH) (local.get $b))))
              (i32.or (i32.eqz (local.get $top)) (i32.ne (local.get $lid) (i32.const 0))))
          (then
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
                    (if (local.get $full)
                      (then
                        ;; and at most cap2 = 0.25 (M[a] R40) XV[a] dP/PT[a]
                        (local.set $cap
                          (f64.div
                            (f64.mul
                              (f64.mul
                                (f64.mul (f64.const 0.25)
                                  (f64.mul
                                    (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $a8))))
                                    (f64.const 0x1p-40)))
                                (f64.load (i32.add (global.get $aXV) (local.get $a8))))
                              (local.get $dp))
                            (f64.load (i32.add (global.get $aPT) (local.get $a8)))))
                        (if (f64.gt (local.get $dm) (local.get $cap)) (then (local.set $dm (local.get $cap))))))
                    ;; Dm = N(dm S40);  dmr = Dm R40;  De = N(dmr (UL[b] + pb vv + KS[b] + GZ[kb]) S18)
                    (local.set $dmi (call $f_n (f64.mul (local.get $dm) (f64.const 1099511627776))))
                    (local.set $dmr (f64.mul (f64.convert_i64_s (local.get $dmi)) (f64.const 0x1p-40)))
                    (local.set $de
                      (call $f_n
                        (f64.mul
                          (f64.mul (local.get $dmr)
                            (f64.add
                              (f64.add
                                (f64.add (f64.load (i32.add (global.get $aUL) (local.get $b8)))
                                  (f64.mul (local.get $pb) (local.get $vv)))
                                (local.get $ksb))
                              (local.get $gzk)))
                          (f64.const 262144))))
                    (if (i32.eqz (local.get $top))
                      (then
                        ;; into the composite above
                        (local.set $p (i32.add (global.get $aM) (local.get $b8)))
                        (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $dmi)))
                        (local.set $p (i32.add (global.get $aM) (local.get $a8)))
                        (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $dmi)))
                        (local.set $p (i32.add (global.get $aE) (local.get $b8)))
                        (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $de)))
                        (local.set $p (i32.add (global.get $aE) (local.get $a8)))
                        (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $de))))
                      (else
                        (if (i32.and (i32.eq (local.get $lid) (i32.const 1)) (i32.load offset=40 (local.get $o)))
                          (then
                            ;; the condenser: the mass comes back as the dense phase, Dr = N(dmr (hRet + KS[b] + GZ[kb]) S18)
                            (local.set $dr
                              (call $f_n
                                (f64.mul
                                  (f64.mul (local.get $dmr)
                                    (f64.add
                                      (f64.add (f64.load offset=152 (local.get $o)) (local.get $ksb))
                                      (local.get $gzk)))
                                  (f64.const 262144))))
                            (local.set $p (i32.add (global.get $aE) (local.get $b8)))
                            (i64.store (local.get $p)
                              (i64.add (i64.load (local.get $p)) (i64.sub (local.get $dr) (local.get $de))))
                            (call $f_add (i32.const 13) (i64.sub (local.get $de) (local.get $dr)))  ;; lid
                            (call $f_add (i32.const 2) (local.get $dmi)))  ;; lidM
                          (else
                            ;; the vent: the steam is gone
                            (local.set $p (i32.add (global.get $aM) (local.get $b8)))
                            (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $dmi)))
                            (local.set $p (i32.add (global.get $aE) (local.get $b8)))
                            (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $de)))
                            (call $f_add (i32.const 0) (local.get $dmi))  ;; outM
                            (call $f_add (i32.const 14) (local.get $de))))))))))))  ;; outE
        ;; the heavy sinks: not at the top, with a pull, under a composite that holds water
        (br_if $next (local.get $top))
        (br_if $next (i32.eqz (f64.gt (local.get $g) (f64.const 0))))
        (br_if $next (i32.eqz (i32.load8_u (i32.add (global.get $aST) (local.get $a)))))
        (local.set $vl (f64.load (i32.add (global.get $aVL) (local.get $b8))))
        (local.set $vh (f64.load (i32.add (global.get $aVH) (local.get $a8))))
        (br_if $next (i32.eqz (f64.gt (local.get $vl) (f64.mul (local.get $vh) (f64.const 1.02)))))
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
        ;; Mu = N(dV/vl S40);  Md = N(dV/vh S40);  each with its own energy at its own layer's height
        (local.set $mu
          (call $f_n (f64.mul (f64.div (local.get $dv) (local.get $vl)) (f64.const 1099511627776))))
        (local.set $md
          (call $f_n (f64.mul (f64.div (local.get $dv) (local.get $vh)) (f64.const 1099511627776))))
        (local.set $eu
          (call $f_n
            (f64.mul
              (f64.mul (f64.mul (f64.convert_i64_s (local.get $mu)) (f64.const 0x1p-40))
                (f64.add
                  (f64.add (f64.load (i32.add (global.get $aUL) (local.get $b8))) (local.get $ksb))
                  (local.get $gzk)))
              (f64.const 262144))))
        (local.set $ed
          (call $f_n
            (f64.mul
              (f64.mul (f64.mul (f64.convert_i64_s (local.get $md)) (f64.const 0x1p-40))
                (f64.add
                  (f64.add (f64.load (i32.add (global.get $aUH) (local.get $a8)))
                    (f64.load (i32.add (global.get $aKS) (local.get $a8))))
                  (f64.load offset=312 (i32.add (local.get $o) (i32.shl (local.get $kb) (i32.const 3))))))  ;; GZ[kb + 1]
              (f64.const 262144))))
        (local.set $p (i32.add (global.get $aM) (local.get $b8)))
        (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (i64.sub (local.get $md) (local.get $mu))))
        (local.set $p (i32.add (global.get $aM) (local.get $a8)))
        (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (i64.sub (local.get $mu) (local.get $md))))
        (local.set $p (i32.add (global.get $aE) (local.get $b8)))
        (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (i64.sub (local.get $ed) (local.get $eu))))
        (local.set $p (i32.add (global.get $aE) (local.get $a8)))
        (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (i64.sub (local.get $eu) (local.get $ed)))))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (local.set $b8 (i32.add (local.get $b8) (i32.const 8)))
      (local.set $q (i32.add (local.get $q) (i32.const 1)))
      (br $ql)))
    (local.set $kb (i32.add (local.get $kb) (i32.const 1)))
    (br $kl))))

;; ---------------------------------------------------------------------------------------------
;; conduction (B9)

;; $f_pair(tau, a8, b8, geo, da, db): heat between composites a and b (their byte offsets). Nothing unless
;; KC[a] > 0, KC[b] > 0 and geo > 0, and nothing where the two temperatures are equal.
;; q = tau geo dT/(da/KC[a] + db/KC[b]), held to +-cap, cap = $fCap abs(dT) CC[a] CC[b]/(CC[a] + CC[b]);
;; x = N(q S18); HQ[a] -= x; HQ[b] += x.
(func $f_pair (param $tau f64) (param $a8 i32) (param $b8 i32) (param $geo f64) (param $da f64) (param $db f64)
  (local $p i32) (local $x i64)
  (local $ka f64) (local $kb f64) (local $dt f64) (local $q f64) (local $cap f64) (local $ca f64) (local $cb f64)
  (local.set $ka (f64.load (i32.add (global.get $aKC) (local.get $a8))))
  (local.set $kb (f64.load (i32.add (global.get $aKC) (local.get $b8))))
  (if (i32.eqz
        (i32.and
          (i32.and (f64.gt (local.get $ka) (f64.const 0)) (f64.gt (local.get $kb) (f64.const 0)))
          (f64.gt (local.get $geo) (f64.const 0))))
    (then (return)))
  (local.set $dt
    (f64.sub (f64.load (i32.add (global.get $aT) (local.get $a8)))
      (f64.load (i32.add (global.get $aT) (local.get $b8)))))
  (if (f64.eq (local.get $dt) (f64.const 0)) (then (return)))
  (local.set $q
    (f64.div (f64.mul (f64.mul (local.get $tau) (local.get $geo)) (local.get $dt))
      (f64.add (f64.div (local.get $da) (local.get $ka)) (f64.div (local.get $db) (local.get $kb)))))
  (local.set $ca (f64.load (i32.add (global.get $aCC) (local.get $a8))))
  (local.set $cb (f64.load (i32.add (global.get $aCC) (local.get $b8))))
  (local.set $cap
    (f64.div
      (f64.mul (f64.mul (f64.mul (global.get $fCap) (f64.abs (local.get $dt))) (local.get $ca)) (local.get $cb))
      (f64.add (local.get $ca) (local.get $cb))))
  (if (f64.gt (local.get $q) (local.get $cap))
    (then (local.set $q (local.get $cap)))
    (else
      (if (f64.lt (local.get $q) (f64.neg (local.get $cap)))
        (then (local.set $q (f64.neg (local.get $cap)))))))
  (local.set $x (call $f_n (f64.mul (local.get $q) (f64.const 262144))))
  (local.set $p (i32.add (global.get $aHQ) (local.get $a8)))
  (i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $x)))
  (local.set $p (i32.add (global.get $aHQ) (local.get $b8)))
  (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x))))

;; $f_touch(tau, s, c8, geo, d): heat through face s, held at faceT[s], into composite c. Nothing unless
;; KC[c] > 0, geo > 0 and d > 0, and nothing where the two temperatures are equal.
;; q = tau geo KC[c] dT/d, held to +-cap, cap = $fCap abs(dT) CC[c];  x = N(q S18); HQ[c] += x; face[s] += x.
(func $f_touch (param $tau f64) (param $s i32) (param $c8 i32) (param $geo f64) (param $d f64)
  (local $p i32) (local $x i64) (local $kc f64) (local $dt f64) (local $q f64) (local $cap f64)
  (local.set $kc (f64.load (i32.add (global.get $aKC) (local.get $c8))))
  (if (i32.eqz
        (i32.and
          (i32.and (f64.gt (local.get $kc) (f64.const 0)) (f64.gt (local.get $geo) (f64.const 0)))
          (f64.gt (local.get $d) (f64.const 0))))
    (then (return)))
  (local.set $dt
    (f64.sub (f64.load offset=256 (i32.add (global.get $FW5) (i32.shl (local.get $s) (i32.const 3))))  ;; faceT[s]
      (f64.load (i32.add (global.get $aT) (local.get $c8)))))
  (if (f64.eq (local.get $dt) (f64.const 0)) (then (return)))
  (local.set $q
    (f64.div
      (f64.mul (f64.mul (f64.mul (local.get $tau) (local.get $geo)) (local.get $kc)) (local.get $dt))
      (local.get $d)))
  (local.set $cap
    (f64.mul (f64.mul (global.get $fCap) (f64.abs (local.get $dt)))
      (f64.load (i32.add (global.get $aCC) (local.get $c8)))))
  (if (f64.gt (local.get $q) (local.get $cap))
    (then (local.set $q (local.get $cap)))
    (else
      (if (f64.lt (local.get $q) (f64.neg (local.get $cap)))
        (then (local.set $q (f64.neg (local.get $cap)))))))
  (local.set $x (call $f_n (f64.mul (local.get $q) (f64.const 262144))))
  (local.set $p (i32.add (global.get $aHQ) (local.get $c8)))
  (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x)))
  (call $f_add (i32.add (i32.const 7) (local.get $s)) (local.get $x)))  ;; face[s]

;; $f_surface(q) -> i32: the composite the top face meets in column q: the top one where it is full; else the
;; highest that holds water with FL + FI >= surfMin; -1 with none.
(func $f_surface (param $q i32) (result i32)
  (local $sz i32) (local $c i32) (local $c8 i32)
  (local.set $sz (i32.load offset=28 (global.get $FW5)))
  (local.set $c
    (i32.add (i32.mul (i32.sub (i32.load offset=20 (global.get $FW5)) (i32.const 1)) (local.get $sz))
      (local.get $q)))
  (if (i32.eq (i32.load8_u (i32.add (global.get $aST) (local.get $c))) (i32.const 2))
    (then (return (local.get $c))))
  (loop $l
    (local.set $c8 (i32.shl (local.get $c) (i32.const 3)))
    (if (i32.and (i32.ne (i32.load8_u (i32.add (global.get $aST) (local.get $c))) (i32.const 0))
          (f64.ge
            (f64.add (f64.load (i32.add (global.get $aFL) (local.get $c8)))
              (f64.load (i32.add (global.get $aFI) (local.get $c8))))
            (f64.const 0.05)))
      (then (return (local.get $c))))
    (if (i32.lt_u (local.get $c) (local.get $sz)) (then (return (i32.const -1))))
    (local.set $c (i32.sub (local.get $c) (local.get $sz)))
    (br $l))
  (unreachable))

;; $f_cond(dt): conduction, run where heat > 0. tau = heat dt; nothing where !(tau > 0). For every composite,
;; in the order of the index: HQ <- 0 and its KC, CC and HH; its pairs with the composites below it, along x,
;; y and z; the touch of every held wall and of the held floor that it stands on. Then the held top's touch
;; on each column, and E += HQ. The six numbers are read once, from the page of 9v_book5.wat.
(func $f_cond (param $dt f64)
  (local $o i32) (local $nx i32) (local $ny i32) (local $nz i32) (local $sz i32) (local $nx8 i32) (local $sz8 i32)
  (local $i i32) (local $j i32) (local $k i32) (local $c i32) (local $c8 i32) (local $st i32) (local $p i32)
  (local $tau f64) (local $dx f64) (local $dy f64) (local $dz f64)
  (local $fl f64) (local $fi f64) (local $fv f64) (local $s f64) (local $xi f64) (local $xv f64)
  (local $hc f64) (local $hn f64)
  (local $kIce f64) (local $kLiq f64) (local $kVap f64) (local $cIce f64) (local $cLiq f64) (local $cVap f64)
  (local.set $o (global.get $FW5))
  (local.set $tau (f64.mul (f64.load offset=120 (local.get $o)) (local.get $dt)))
  (if (i32.eqz (f64.gt (local.get $tau) (f64.const 0))) (then (return)))
  (local.set $kIce (f64.load offset=64 (global.get $VW5)))
  (local.set $kLiq (f64.load offset=72 (global.get $VW5)))
  (local.set $kVap (f64.load offset=80 (global.get $VW5)))
  (local.set $cIce (f64.load offset=88 (global.get $VW5)))
  (local.set $cLiq (f64.load offset=96 (global.get $VW5)))
  (local.set $cVap (f64.load offset=104 (global.get $VW5)))
  (local.set $nx (i32.load offset=12 (local.get $o)))
  (local.set $ny (i32.load offset=16 (local.get $o)))
  (local.set $nz (i32.load offset=20 (local.get $o)))
  (local.set $sz (i32.load offset=28 (local.get $o)))
  (local.set $nx8 (i32.shl (local.get $nx) (i32.const 3)))
  (local.set $sz8 (i32.shl (local.get $sz) (i32.const 3)))
  (local.set $dx (f64.load offset=48 (local.get $o)))
  (local.set $dy (f64.load offset=56 (local.get $o)))
  (local.set $dz (f64.load offset=64 (local.get $o)))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then
        ;; a layer at rest conducts nothing, and no pass reads its KC, CC, HH or HQ
        (local.set $c (i32.add (local.get $c) (local.get $sz)))
        (local.set $c8 (i32.add (local.get $c8) (local.get $sz8)))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
    (local.set $j (i32.const 0))
    (block $jd (loop $jl
      (br_if $jd (i32.ge_u (local.get $j) (local.get $ny)))
      (local.set $i (i32.const 0))
      (block $id (loop $il
        (br_if $id (i32.ge_u (local.get $i) (local.get $nx)))
        (i64.store (i32.add (global.get $aHQ) (local.get $c8)) (i64.const 0))
        (local.set $st (i32.load8_u (i32.add (global.get $aST) (local.get $c))))
        (if (i32.eqz (local.get $st))
          (then
            (f64.store (i32.add (global.get $aKC) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aCC) (local.get $c8)) (f64.const 0))
            (f64.store (i32.add (global.get $aHH) (local.get $c8)) (f64.const 0)))
          (else
            ;; KC <- s > 0 ? (FL kLiq + FI kIce + FV kVap)/s : 0.0, s = FL + FI + FV
            (local.set $fl (f64.load (i32.add (global.get $aFL) (local.get $c8))))
            (local.set $fi (f64.load (i32.add (global.get $aFI) (local.get $c8))))
            (local.set $fv (f64.load (i32.add (global.get $aFV) (local.get $c8))))
            (local.set $s (f64.add (f64.add (local.get $fl) (local.get $fi)) (local.get $fv)))
            (f64.store (i32.add (global.get $aKC) (local.get $c8))
              (if (result f64) (f64.gt (local.get $s) (f64.const 0))
                (then
                  (f64.div
                    (f64.add
                      (f64.add
                        (f64.mul (local.get $fl) (local.get $kLiq))
                        (f64.mul (local.get $fi) (local.get $kIce)))
                      (f64.mul (local.get $fv) (local.get $kVap)))
                    (local.get $s)))
                (else (f64.const 0))))
            ;; CC <- M R40 (XI cIce + XV cVap + (1.0 - XI - XV) cLiq)
            (local.set $xi (f64.load (i32.add (global.get $aXI) (local.get $c8))))
            (local.set $xv (f64.load (i32.add (global.get $aXV) (local.get $c8))))
            (f64.store (i32.add (global.get $aCC) (local.get $c8))
              (f64.mul
                (f64.mul (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $c8))))
                  (f64.const 0x1p-40))
                (f64.add
                  (f64.add (f64.mul (local.get $xi) (local.get $cIce)) (f64.mul (local.get $xv) (local.get $cVap)))
                  (f64.mul (f64.sub (f64.sub (f64.const 1) (local.get $xi)) (local.get $xv))
                    (local.get $cLiq)))))
            ;; HH <- the share of its height the water fills: 1.0 where full, else PHI
            (local.set $hc (f64.const 1))
            (if (i32.ne (local.get $st) (i32.const 2))
              (then (local.set $hc (f64.load (i32.add (global.get $aPHI) (local.get $c8))))))
            (f64.store (i32.add (global.get $aHH) (local.get $c8)) (local.get $hc))
            ;; the pair along x: (c - 1, c, min/dx, 0.5 dx, 0.5 dx), min the lesser of the two HH
            (if (local.get $i)
              (then
                (if (i32.load8_u (i32.sub (i32.add (global.get $aST) (local.get $c)) (i32.const 1)))
                  (then
                    (local.set $hn (f64.load (i32.sub (i32.add (global.get $aHH) (local.get $c8)) (i32.const 8))))
                    (call $f_pair (local.get $tau) (i32.sub (local.get $c8) (i32.const 8)) (local.get $c8)
                      (f64.div
                        (select (local.get $hn) (local.get $hc) (f64.lt (local.get $hn) (local.get $hc)))
                        (local.get $dx))
                      (f64.mul (f64.const 0.5) (local.get $dx))
                      (f64.mul (f64.const 0.5) (local.get $dx)))))))
            ;; along y: (c - nx, c, min/dy, 0.5 dy, 0.5 dy)
            (if (local.get $j)
              (then
                (if (i32.load8_u (i32.sub (i32.add (global.get $aST) (local.get $c)) (local.get $nx)))
                  (then
                    (local.set $hn (f64.load (i32.sub (i32.add (global.get $aHH) (local.get $c8)) (local.get $nx8))))
                    (call $f_pair (local.get $tau) (i32.sub (local.get $c8) (local.get $nx8)) (local.get $c8)
                      (f64.div
                        (select (local.get $hn) (local.get $hc) (f64.lt (local.get $hn) (local.get $hc)))
                        (local.get $dy))
                      (f64.mul (f64.const 0.5) (local.get $dy))
                      (f64.mul (f64.const 0.5) (local.get $dy)))))))
            ;; along z, on a full composite below, where c is full or settled: (c - SZ, c, 1.0/dz, 0.5 dz, 0.5 HH[c] dz)
            (if (local.get $k)
              (then
                (if (i32.and
                      (i32.eq
                        (i32.load8_u (i32.sub (i32.add (global.get $aST) (local.get $c)) (local.get $sz)))
                        (i32.const 2))
                      (i32.or (i32.eq (local.get $st) (i32.const 2))
                        (i32.load8_u (i32.add (global.get $aSET) (local.get $c)))))
                  (then
                    (call $f_pair (local.get $tau) (i32.sub (local.get $c8) (local.get $sz8)) (local.get $c8)
                      (f64.div (f64.const 1) (local.get $dz))
                      (f64.mul (f64.const 0.5) (local.get $dz))
                      (f64.mul (f64.mul (f64.const 0.5) (local.get $hc)) (local.get $dz)))))))
            ;; the walls x- and x+: the touch (s, c, HH[c]/dx, 0.5 dx)
            (if (i32.eqz (local.get $i))
              (then
                (if (i32.eq (i32.load offset=232 (local.get $o)) (i32.const 1))
                  (then
                    (call $f_touch (local.get $tau) (i32.const 0) (local.get $c8)
                      (f64.div (local.get $hc) (local.get $dx)) (f64.mul (f64.const 0.5) (local.get $dx)))))))
            (if (i32.eq (local.get $i) (i32.sub (local.get $nx) (i32.const 1)))
              (then
                (if (i32.eq (i32.load offset=236 (local.get $o)) (i32.const 1))
                  (then
                    (call $f_touch (local.get $tau) (i32.const 1) (local.get $c8)
                      (f64.div (local.get $hc) (local.get $dx)) (f64.mul (f64.const 0.5) (local.get $dx)))))))
            ;; the walls y- and y+, with dy
            (if (i32.eqz (local.get $j))
              (then
                (if (i32.eq (i32.load offset=240 (local.get $o)) (i32.const 1))
                  (then
                    (call $f_touch (local.get $tau) (i32.const 2) (local.get $c8)
                      (f64.div (local.get $hc) (local.get $dy)) (f64.mul (f64.const 0.5) (local.get $dy)))))))
            (if (i32.eq (local.get $j) (i32.sub (local.get $ny) (i32.const 1)))
              (then
                (if (i32.eq (i32.load offset=244 (local.get $o)) (i32.const 1))
                  (then
                    (call $f_touch (local.get $tau) (i32.const 3) (local.get $c8)
                      (f64.div (local.get $hc) (local.get $dy)) (f64.mul (f64.const 0.5) (local.get $dy)))))))
            ;; the floor: the touch (4, c, (full or settled ? 1.0 : HH[c])/dz, 0.5 HH[c] dz)
            (if (i32.eqz (local.get $k))
              (then
                (if (i32.eq (i32.load offset=248 (local.get $o)) (i32.const 1))
                  (then
                    (call $f_touch (local.get $tau) (i32.const 4) (local.get $c8)
                      (f64.div
                        (select (f64.const 1) (local.get $hc)
                          (i32.or (i32.eq (local.get $st) (i32.const 2))
                            (i32.load8_u (i32.add (global.get $aSET) (local.get $c)))))
                        (local.get $dz))
                      (f64.mul (f64.mul (f64.const 0.5) (local.get $hc)) (local.get $dz)))))))))
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $il)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $jl)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))
  ;; the top: for every column, the touch (5, c, 1.0/dz, 0.5 HH[c] dz) on the composite the top face meets
  (if (i32.eq (i32.load offset=252 (local.get $o)) (i32.const 1))
    (then
      (local.set $i (i32.const 0))
      (block $qd (loop $ql
        (br_if $qd (i32.ge_u (local.get $i) (local.get $sz)))
        (local.set $c (call $f_surface (local.get $i)))
        (if (i32.ge_s (local.get $c) (i32.const 0))
          (then
            (local.set $c8 (i32.shl (local.get $c) (i32.const 3)))
            (call $f_touch (local.get $tau) (i32.const 5) (local.get $c8)
              (f64.div (f64.const 1) (local.get $dz))
              (f64.mul (f64.mul (f64.const 0.5) (f64.load (i32.add (global.get $aHH) (local.get $c8))))
                (local.get $dz)))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $ql)))))
  ;; E += HQ, layer by layer: a layer at rest took no heat, and its HQ was not written
  (local.set $c8 (i32.const 0))
  (local.set $k (i32.const 0))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (local.set $i (i32.add (local.get $c8) (local.get $sz8)))
    (if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))
      (then (local.set $c8 (local.get $i)))
      (else
        (block $cd (loop $cl
          (br_if $cd (i32.ge_u (local.get $c8) (local.get $i)))
          (local.set $p (i32.add (global.get $aE) (local.get $c8)))
          (i64.store (local.get $p)
            (i64.add (i64.load (local.get $p)) (i64.load (i32.add (global.get $aHQ) (local.get $c8)))))
          (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
          (br $cl)))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl))))

;; ---------------------------------------------------------------------------------------------
;; the guards and the tick (B10)

;; $f_gpass: nothing unless guardHot > 0 or guardCold > 0. A composite that holds water and is over the hot
;; guard, or under the cold one, gives or takes the heat that brings it back: q = M R40 cLiq (guard - T), cLiq the
;; liquid's heat that f_law handed; x = N(q S18); E += x; guard += x; guards + 1.
(func $f_gpass
  (local $o i32) (local $c i32) (local $c8 i32) (local $nc i32) (local $p i32) (local $x i64)
  (local $hot f64) (local $cold f64) (local $t f64) (local $q f64) (local $cLiq f64)
  (local.set $o (global.get $FW5))
  (local.set $hot (f64.load offset=136 (local.get $o)))
  (local.set $cold (f64.load offset=144 (local.get $o)))
  (if (i32.eqz (i32.or (f64.gt (local.get $hot) (f64.const 0)) (f64.gt (local.get $cold) (f64.const 0))))
    (then (return)))
  (local.set $cLiq (f64.load offset=96 (global.get $VW5)))
  (local.set $nc (i32.load offset=24 (local.get $o)))
  (block $cd (loop $cl
    (br_if $cd (i32.ge_u (local.get $c) (local.get $nc)))
    (block $next
      (br_if $next (i32.eqz (i32.load8_u (i32.add (global.get $aST) (local.get $c)))))
      (local.set $c8 (i32.shl (local.get $c) (i32.const 3)))
      (local.set $t (f64.load (i32.add (global.get $aT) (local.get $c8))))
      (local.set $q (f64.const 0))
      (if (i32.and (f64.gt (local.get $hot) (f64.const 0)) (f64.gt (local.get $t) (local.get $hot)))
        (then
          (local.set $q
            (f64.mul
              (f64.mul
                (f64.mul (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $c8))))
                  (f64.const 0x1p-40))
                (local.get $cLiq))
              (f64.sub (local.get $hot) (local.get $t)))))
        (else
          (if (i32.and (f64.gt (local.get $cold) (f64.const 0)) (f64.lt (local.get $t) (local.get $cold)))
            (then
              (local.set $q
                (f64.mul
                  (f64.mul
                    (f64.mul (f64.convert_i64_s (i64.load (i32.add (global.get $aM) (local.get $c8))))
                      (f64.const 0x1p-40))
                    (local.get $cLiq))
                  (f64.sub (local.get $cold) (local.get $t))))))))
      (br_if $next (i32.eqz (f64.ne (local.get $q) (f64.const 0))))
      (local.set $x (call $f_n (f64.mul (local.get $q) (f64.const 262144))))
      (local.set $p (i32.add (global.get $aE) (local.get $c8)))
      (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x)))
      (call $f_add (i32.const 6) (local.get $x))  ;; guard
      (i64.store offset=208 (local.get $o) (i64.add (i64.load offset=208 (local.get $o)) (i64.const 1))))  ;; guards
    (local.set $c (i32.add (local.get $c) (i32.const 1)))
    (br $cl))))

;; $f_still(k) -> i32: 1 where layer k is still: every composite of it holds no mass and no energy, is
;; empty as a read left it (ST 0, LPH 255), and each of its faces, the lower z faces and the level faces,
;; holds no momentum and the velocity +0.0. A wall's face holds 0 always, so the level faces are read with
;; the walls': SZ + ny x faces from k (SZ + ny), SZ + nx y faces from k (SZ + nx).
(func $f_still (param $k i32) (result i32)
  (local $o i32) (local $sz i32) (local $n i32) (local $p i32) (local $e i32)
  (local.set $o (global.get $FW5))
  (local.set $sz (i32.load offset=28 (local.get $o)))
  ;; the composites' stores and their lower z faces
  (local.set $p (i32.shl (i32.mul (local.get $k) (local.get $sz)) (i32.const 3)))
  (local.set $e (i32.add (local.get $p) (i32.shl (local.get $sz) (i32.const 3))))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
    (if (i64.ne
          (i64.or
            (i64.or (i64.load (i32.add (global.get $aM) (local.get $p)))
              (i64.load (i32.add (global.get $aE) (local.get $p))))
            (i64.or (i64.load (i32.add (global.get $aPZ) (local.get $p)))
              (i64.load (i32.add (global.get $aUZ) (local.get $p)))))
          (i64.const 0))
      (then (return (i32.const 0))))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br $l)))
  ;; their states
  (local.set $p (i32.mul (local.get $k) (local.get $sz)))
  (local.set $e (i32.add (local.get $p) (local.get $sz)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
    (if (i32.or (i32.load8_u (i32.add (global.get $aST) (local.get $p)))
          (i32.ne (i32.load8_u (i32.add (global.get $aLPH) (local.get $p))) (i32.const 255)))
      (then (return (i32.const 0))))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (br $l)))
  ;; the x faces
  (local.set $n (i32.add (local.get $sz) (i32.load offset=16 (local.get $o))))
  (local.set $p (i32.shl (i32.mul (local.get $k) (local.get $n)) (i32.const 3)))
  (local.set $e (i32.add (local.get $p) (i32.shl (local.get $n) (i32.const 3))))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
    (if (i64.ne
          (i64.or (i64.load (i32.add (global.get $aPX) (local.get $p)))
            (i64.load (i32.add (global.get $aUX) (local.get $p))))
          (i64.const 0))
      (then (return (i32.const 0))))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br $l)))
  ;; the y faces
  (local.set $n (i32.add (local.get $sz) (i32.load offset=12 (local.get $o))))
  (local.set $p (i32.shl (i32.mul (local.get $k) (local.get $n)) (i32.const 3)))
  (local.set $e (i32.add (local.get $p) (i32.shl (local.get $n) (i32.const 3))))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
    (if (i64.ne
          (i64.or (i64.load (i32.add (global.get $aPY) (local.get $p)))
            (i64.load (i32.add (global.get $aUY) (local.get $p))))
          (i64.const 0))
      (then (return (i32.const 0))))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br $l)))
  (i32.const 1))

;; $f_rest: $fQ <- the layers at rest in the tick that begins (B10a): bit k where layer k and the two layers
;; on each side of it, those the box has, are still. A tick changes no word of such a layer but P and PL,
;; which the read sets to the medium's pressure, and books nothing for it but its walls' impulses: water
;; reaches at most two layers past the layers that are not still (the transport one, the steam that rises
;; one more), and momentum the faces of those two.
(func $f_rest
  (local $nz i32) (local $k i32) (local $t i32)
  (local.set $nz (i32.load offset=20 (global.get $FW5)))
  (block $kd (loop $kl
    (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
    (local.set $t (i32.or (local.get $t) (i32.shl (call $f_still (local.get $k)) (local.get $k))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $kl)))
  ;; a layer the box does not have counts as still: the bits from nz up are set
  (local.set $k (i32.sub (i32.shl (i32.const 1) (local.get $nz)) (i32.const 1)))
  (local.set $t (i32.or (local.get $t) (i32.xor (local.get $k) (i32.const -1))))
  (global.set $fQ
    (i32.and
      (i32.and
        (i32.and (local.get $t) (i32.or (i32.shl (local.get $t) (i32.const 1)) (i32.const 1)))
        (i32.and (i32.or (i32.shl (local.get $t) (i32.const 2)) (i32.const 3))
          (i32.shr_u (local.get $t) (i32.const 1))))
      (i32.and (i32.shr_u (local.get $t) (i32.const 2)) (local.get $k)))))

;; $f_tick1(dt): a tick outside a beat, so the beat's looks begin again ($b_ended). The layers at rest;
;; the velocities; the transport; the velocities; the read; the
;; kick; the exchange; conduction where heat > 0; the guards; time + dt; ticks + 1.
(func $f_tick1 (param $dt f64)
  (call $b_ended)
  (call $f_rest)
  (call $f_vel)
  (call $f_carry (local.get $dt))
  (call $f_vel)
  (call $f_read)
  (call $f_kick (local.get $dt))
  (call $f_exch (local.get $dt))
  (if (f64.gt (f64.load offset=120 (global.get $FW5)) (f64.const 0))
    (then (call $f_cond (local.get $dt))))
  (call $f_gpass)
  (global.set $fQ (i32.const 0))
  (f64.store offset=112 (global.get $FW5)
    (f64.add (f64.load offset=112 (global.get $FW5)) (local.get $dt)))  ;; time
  (i64.store offset=192 (global.get $FW5)
    (i64.add (i64.load offset=192 (global.get $FW5)) (i64.const 1))))  ;; ticks

;; ---------------------------------------------------------------------------------------------
;; sums of 128 bits (B12): the low word in $fLo, the high in $fHi

;; $f_s128(x): the sum += x, a 64-bit integer with its sign.
(func $f_s128 (param $x i64)
  (local $lo i64)
  (local.set $lo (i64.add (global.get $fLo) (local.get $x)))
  (global.set $fLo (local.get $lo))
  (global.set $fHi
    (i64.add (i64.add (global.get $fHi) (i64.shr_s (local.get $x) (i64.const 63)))
      (i64.extend_i32_u (i64.lt_u (local.get $lo) (local.get $x))))))

;; $f_a128(p): the sum += the 128 bits at p, the low word and then the high.
(func $f_a128 (param $p i32)
  (local $x i64) (local $lo i64)
  (local.set $x (i64.load (local.get $p)))
  (local.set $lo (i64.add (global.get $fLo) (local.get $x)))
  (global.set $fLo (local.get $lo))
  (global.set $fHi
    (i64.add (i64.add (global.get $fHi) (i64.load offset=8 (local.get $p)))
      (i64.extend_i32_u (i64.lt_u (local.get $lo) (local.get $x))))))

;; $f_m128(p): the sum -= the 128 bits at p. The low words borrow where the sum's is the lesser.
(func $f_m128 (param $p i32)
  (local $x i64) (local $lo i64)
  (local.set $x (i64.load (local.get $p)))
  (local.set $lo (global.get $fLo))
  (global.set $fLo (i64.sub (local.get $lo) (local.get $x)))
  (global.set $fHi
    (i64.sub (i64.sub (global.get $fHi) (i64.load offset=8 (local.get $p)))
      (i64.extend_i32_u (i64.lt_u (local.get $lo) (local.get $x))))))

;; $f_sum(p, n): the sum += each of the n 64-bit integers at p, with its sign.
(func $f_sum (param $p i32) (param $n i32)
  (local $e i32) (local $x i64) (local $lo i64) (local $hi i64)
  (local.set $lo (global.get $fLo))
  (local.set $hi (global.get $fHi))
  (local.set $e (i32.add (local.get $p) (i32.shl (local.get $n) (i32.const 3))))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
    (local.set $x (i64.load (local.get $p)))
    (local.set $lo (i64.add (local.get $lo) (local.get $x)))
    (local.set $hi
      (i64.add (i64.add (local.get $hi) (i64.shr_s (local.get $x) (i64.const 63)))
        (i64.extend_i32_u (i64.lt_u (local.get $lo) (local.get $x)))))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br $l)))
  (global.set $fLo (local.get $lo))
  (global.set $fHi (local.get $hi)))

;; $f_nf(d) -> i32: the faces along axis d, the walls' with them: (nx + 1) ny nz, nx (ny + 1) nz, nx ny (nz + 1).
(func $f_nf (param $d i32) (result i32)
  (local $nx i32) (local $ny i32) (local $nz i32)
  (local.set $nx (i32.load offset=12 (global.get $FW5)))
  (local.set $ny (i32.load offset=16 (global.get $FW5)))
  (local.set $nz (i32.load offset=20 (global.get $FW5)))
  (if (i32.eqz (local.get $d))
    (then (return (i32.mul (i32.mul (i32.add (local.get $nx) (i32.const 1)) (local.get $ny)) (local.get $nz)))))
  (if (i32.eq (local.get $d) (i32.const 1))
    (then (return (i32.mul (i32.mul (local.get $nx) (i32.add (local.get $ny) (i32.const 1))) (local.get $nz)))))
  (i32.mul (i32.mul (local.get $nx) (local.get $ny)) (i32.add (local.get $nz) (i32.const 1))))

;; $f_sums(i): the sum <- the stores' own part of ledger i: 0 the masses; 1 the energies, and QV once for every
;; full composite; 2, 3, 4 the momenta of every face along x, y, z.
(func $f_sums (param $i i32)
  (local $nc i32) (local $c i32) (local $qv i64)
  (global.set $fLo (i64.const 0))
  (global.set $fHi (i64.const 0))
  (local.set $nc (i32.load offset=24 (global.get $FW5)))
  (if (i32.eqz (local.get $i))
    (then
      (call $f_sum (global.get $aM) (local.get $nc))
      (return)))
  (if (i32.eq (local.get $i) (i32.const 1))
    (then
      (call $f_sum (global.get $aE) (local.get $nc))
      (local.set $qv (i64.load offset=184 (global.get $FW5)))
      (block $d (loop $l
        (br_if $d (i32.ge_u (local.get $c) (local.get $nc)))
        (if (i32.eq (i32.load8_u (i32.add (global.get $aST) (local.get $c))) (i32.const 2))
          (then (call $f_s128 (local.get $qv))))
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (br $l)))
      (return)))
  (if (i32.eq (local.get $i) (i32.const 2))
    (then
      (call $f_sum (global.get $aPX) (call $f_nf (i32.const 0)))
      (return)))
  (if (i32.eq (local.get $i) (i32.const 3))
    (then
      (call $f_sum (global.get $aPY) (call $f_nf (i32.const 1)))
      (return)))
  (call $f_sum (global.get $aPZ) (call $f_nf (i32.const 2))))

;; $f_ledger(i): the sum <- ledger i (B12), 0 when the integers close:
;;   0  sum M + outM + lostM - base[0]
;;   1  sum E + QV (the full composites) - base[1] - (flow + ext + vdp + guard + face[0..5] - lid - outE - lostE + dampE)
;;   2  sum PX - base[2] - (gp[0] + pw[0] - pw[1] - aw[0] - tp[0])
;;   3  sum PY - base[3] - (gp[1] + pw[2] - pw[3] - aw[1] - tp[1])
;;   4  sum PZ - base[4] - (gp[2] + pw[4] - pw[5] - aw[2] - tp[2] - dp)
(func $f_ledger (param $i i32)
  (local $a i32) (local $n i32) (local $s i32)
  (local.set $a (i32.add (global.get $FW5) (i32.const 520)))  ;; account n is at a + 16 n
  (call $f_sums (local.get $i))
  (call $f_m128 (i32.add (i32.add (global.get $FW5) (i32.const 1048)) (i32.shl (local.get $i) (i32.const 4))))
  (if (i32.eqz (local.get $i))
    (then
      (call $f_a128 (local.get $a))  ;; outM
      (call $f_a128 (i32.add (local.get $a) (i32.const 16)))  ;; lostM
      (return)))
  (if (i32.eq (local.get $i) (i32.const 1))
    (then
      (call $f_m128 (i32.add (local.get $a) (i32.const 48)))  ;; flow
      (call $f_m128 (i32.add (local.get $a) (i32.const 64)))  ;; ext
      (call $f_m128 (i32.add (local.get $a) (i32.const 80)))  ;; vdp
      (call $f_m128 (i32.add (local.get $a) (i32.const 96)))  ;; guard
      (local.set $s (i32.const 7))
      (block $d (loop $l
        (br_if $d (i32.ge_u (local.get $s) (i32.const 13)))
        (call $f_m128 (i32.add (local.get $a) (i32.shl (local.get $s) (i32.const 4))))  ;; face[s - 7]
        (local.set $s (i32.add (local.get $s) (i32.const 1)))
        (br $l)))
      (call $f_a128 (i32.add (local.get $a) (i32.const 208)))  ;; lid
      (call $f_a128 (i32.add (local.get $a) (i32.const 224)))  ;; outE
      (call $f_a128 (i32.add (local.get $a) (i32.const 240)))  ;; lostE
      (call $f_m128 (i32.add (local.get $a) (i32.const 256)))  ;; dampE
      (return)))
  ;; a momentum's, along axis n
  (local.set $n (i32.sub (local.get $i) (i32.const 2)))
  (call $f_m128 (i32.add (local.get $a) (i32.shl (i32.add (i32.const 26) (local.get $n)) (i32.const 4))))  ;; gp[n]
  (call $f_m128
    (i32.add (local.get $a) (i32.shl (i32.add (i32.const 17) (i32.shl (local.get $n) (i32.const 1))) (i32.const 4))))  ;; pw[2n]
  (call $f_a128
    (i32.add (local.get $a) (i32.shl (i32.add (i32.const 18) (i32.shl (local.get $n) (i32.const 1))) (i32.const 4))))  ;; pw[2n + 1]
  (call $f_a128 (i32.add (local.get $a) (i32.shl (i32.add (i32.const 23) (local.get $n)) (i32.const 4))))  ;; aw[n]
  (call $f_a128 (i32.add (local.get $a) (i32.shl (i32.add (i32.const 29) (local.get $n)) (i32.const 4))))  ;; tp[n]
  (if (i32.eq (local.get $n) (i32.const 2))
    (then (call $f_a128 (i32.add (local.get $a) (i32.const 512))))))  ;; dp

;; ---------------------------------------------------------------------------------------------
;; the calls (B11). Each but f_begin is refused with code 4 unless a box is laid; then with code 3 for an
;; integer outside its range; then with code 2 for a number.

;; f_guard(hot, cold) -> i32: the two guards' temperatures, 0.0 for none. 2 unless both are finite and at least 0.
(func $f_guard (export "f_guard") (param $hot f64) (param $cold f64) (result i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.eqz
        (i32.and
          (i32.and (call $p_fin (local.get $hot)) (f64.ge (local.get $hot) (f64.const 0)))
          (i32.and (call $p_fin (local.get $cold)) (f64.ge (local.get $cold) (f64.const 0)))))
    (then (return (call $f_refuse (i32.const 2)))))
  (f64.store offset=136 (global.get $FW5) (local.get $hot))
  (f64.store offset=144 (global.get $FW5) (local.get $cold))
  (i32.const 0))

;; f_lid(mode) -> i32: 0 sealed, 1 a condenser that returns the dense phase, 2 a vent. 3 unless mode is 0, 1 or 2.
(func $f_lid (export "f_lid") (param $mode i32) (result i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.gt_u (local.get $mode) (i32.const 2))
    (then (return (call $f_refuse (i32.const 3)))))
  (i32.store offset=32 (global.get $FW5) (local.get $mode))
  (i32.const 0))

;; f_heat(rate) -> i32: the clock of heat, a factor on conduction. 2 unless rate is finite and at least 0.
(func $f_heat (export "f_heat") (param $rate f64) (result i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.eqz (i32.and (call $p_fin (local.get $rate)) (f64.ge (local.get $rate) (f64.const 0))))
    (then (return (call $f_refuse (i32.const 2)))))
  (f64.store offset=120 (global.get $FW5) (local.get $rate))
  (i32.const 0))

;; f_face(s, kind, T) -> i32: face s closed (kind 0) or held at T (kind 1). 3 unless s is from 0 to 5 and kind
;; is 0 or 1; 2 where kind = 1 unless T is finite and over 0. A wall held across a folded direction opens the box
;; first. faceKind[s] <- kind; faceT[s] <- kind = 1 ? T : 0.0. A fold is to be tried.
(func $f_face (export "f_face") (param $s i32) (param $kind i32) (param $t f64) (result i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.or (i32.gt_u (local.get $s) (i32.const 5)) (i32.gt_u (local.get $kind) (i32.const 1)))
    (then (return (call $f_refuse (i32.const 3)))))
  (if (local.get $kind)
    (then
      (if (i32.eqz (i32.and (call $p_fin (local.get $t)) (f64.gt (local.get $t) (f64.const 0))))
        (then (return (call $f_refuse (i32.const 2)))))
      ;; the walls 0 and 1 stand across x, 2 and 3 across y: bit s/2 of the fold
      (if (i32.lt_u (local.get $s) (i32.const 4))
        (then
          (call $b_break
            (i32.shl (i32.const 1) (i32.shr_u (local.get $s) (i32.const 1))))))))
  (i32.store offset=232 (i32.add (global.get $FW5) (i32.shl (local.get $s) (i32.const 2))) (local.get $kind))
  (f64.store offset=256 (i32.add (global.get $FW5) (i32.shl (local.get $s) (i32.const 3)))
    (select (local.get $t) (f64.const 0) (local.get $kind)))
  (call $b_ask)
  (i32.const 0))

;; f_push(gx, gy) -> i32: the pull's level parts. 2 unless both are finite. A push along a folded direction opens the
;; box first. A fold is to be tried.
(func $f_push (export "f_push") (param $gx f64) (param $gy f64) (result i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.eqz (i32.and (call $p_fin (local.get $gx)) (call $p_fin (local.get $gy))))
    (then (return (call $f_refuse (i32.const 2)))))
  (call $b_break
    (i32.or (f64.ne (local.get $gx) (f64.const 0))
      (i32.shl (f64.ne (local.get $gy) (f64.const 0)) (i32.const 1))))
  (f64.store offset=88 (global.get $FW5) (local.get $gx))
  (f64.store offset=96 (global.get $FW5) (local.get $gy))
  (call $b_ask)
  (i32.const 0))

;; f_pull(g1) -> i32: the pull along z moves, and every composite's energy of height with it. 2 unless g1 is
;; finite and at least 0. Where g1 differs from g: for every layer k, z1 = g1 dz (k + 0.5), d = z1 - GZ[k]; for
;; every composite of the layer with M > 0: x = N(d (M R22)); E += x; ext += x; then GZ[k] <- z1. g <- g1.
(func $f_pull (export "f_pull") (param $g1 f64) (result i32)
  (local $o i32) (local $nz i32) (local $sz i32) (local $k i32) (local $q i32) (local $c8 i32) (local $p i32)
  (local $z1 f64) (local $d f64) (local $x i64) (local $m i64)
  (local.set $o (global.get $FW5))
  (if (i32.ne (i32.load (local.get $o)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.eqz (i32.and (call $p_fin (local.get $g1)) (f64.ge (local.get $g1) (f64.const 0))))
    (then (return (call $f_refuse (i32.const 2)))))
  (if (f64.ne (local.get $g1) (f64.load offset=80 (local.get $o)))
    (then
      (local.set $nz (i32.load offset=20 (local.get $o)))
      (local.set $sz (i32.load offset=28 (local.get $o)))
      (block $kd (loop $kl
        (br_if $kd (i32.ge_u (local.get $k) (local.get $nz)))
        (local.set $p (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3))))
        (local.set $z1
          (f64.mul (f64.mul (local.get $g1) (f64.load offset=64 (local.get $o)))
            (f64.add (f64.convert_i32_s (local.get $k)) (f64.const 0.5))))
        (local.set $d (f64.sub (local.get $z1) (f64.load offset=304 (local.get $p))))
        (local.set $q (i32.const 0))
        (block $qd (loop $ql
          (br_if $qd (i32.ge_u (local.get $q) (local.get $sz)))
          (local.set $m (i64.load (i32.add (global.get $aM) (local.get $c8))))
          (if (i64.gt_s (local.get $m) (i64.const 0))
            (then
              (local.set $x
                (call $f_n
                  (f64.mul (local.get $d) (f64.mul (f64.convert_i64_s (local.get $m)) (f64.const 0x1p-22)))))
              (i64.store (i32.add (global.get $aE) (local.get $c8))
                (i64.add (i64.load (i32.add (global.get $aE) (local.get $c8))) (local.get $x)))
              (call $f_add (i32.const 4) (local.get $x))))  ;; ext
          (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (i32.const 1)))
          (br $ql)))
        (f64.store offset=304 (local.get $p) (local.get $z1))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $kl)))
      (f64.store offset=80 (local.get $o) (local.get $g1))))
  (i32.const 0))

;; f_medium(p) -> i32: the medium's pressure moves, and the water it holds gains its volume times the step.
;; 2 unless p is finite and over 0. Where p differs from pamb: Q1 = N(p S18); dp = p - pamb; for every
;; composite: shared, x = N(VW dp S18), E += x, vdp += x; full, vdp += Q1 - QV. pamb <- p; QV <- Q1; the lid's
;; return.
(func $f_medium (export "f_medium") (param $p f64) (result i32)
  (local $o i32) (local $nc i32) (local $c i32) (local $c8 i32) (local $st i32)
  (local $q1 i64) (local $x i64) (local $dq i64) (local $dp f64)
  (local.set $o (global.get $FW5))
  (if (i32.ne (i32.load (local.get $o)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.eqz (i32.and (call $p_fin (local.get $p)) (f64.gt (local.get $p) (f64.const 0))))
    (then (return (call $f_refuse (i32.const 2)))))
  (if (f64.ne (local.get $p) (f64.load offset=72 (local.get $o)))
    (then
      (local.set $q1 (call $f_n (f64.mul (local.get $p) (f64.const 262144))))
      (local.set $dp (f64.sub (local.get $p) (f64.load offset=72 (local.get $o))))
      (local.set $dq (i64.sub (local.get $q1) (i64.load offset=184 (local.get $o))))
      (local.set $nc (i32.load offset=24 (local.get $o)))
      (block $cd (loop $cl
        (br_if $cd (i32.ge_u (local.get $c) (local.get $nc)))
        (local.set $st (i32.load8_u (i32.add (global.get $aST) (local.get $c))))
        (if (i32.eq (local.get $st) (i32.const 1))
          (then
            (local.set $x
              (call $f_n
                (f64.mul
                  (f64.mul (f64.load (i32.add (global.get $aVW) (local.get $c8))) (local.get $dp))
                  (f64.const 262144))))
            (i64.store (i32.add (global.get $aE) (local.get $c8))
              (i64.add (i64.load (i32.add (global.get $aE) (local.get $c8))) (local.get $x)))
            (call $f_add (i32.const 5) (local.get $x)))  ;; vdp
          (else
            (if (i32.eq (local.get $st) (i32.const 2))
              (then (call $f_add (i32.const 5) (local.get $dq))))))
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (br $cl)))
      (f64.store offset=72 (local.get $o) (local.get $p))
      (i64.store offset=184 (local.get $o) (local.get $q1))
      (call $f_lidret)))
  (i32.const 0))

;; f_pool(T, h) -> i32: water at T under the medium, every column filled to the height h, at rest on its own
;; weight. 2 unless T is finite and over 0 and h is finite. A column is laid in the words' cm, ce, cs from the
;; top layer down, each full layer under the weight of those above it, by four reads of the sheet; any read
;; under 0 refuses the call with code 5, bad set back to what it was. Then every composite of layer k takes
;; M <- cm[k], E <- ce[k], ST <- cs[k], VS <- tv; every momentum is 0 and every hint -1; the velocities, the
;; read, the velocities; every account is 0 and the five bases are the stores' sums. Every other array keeps
;; what it held, and so do the time and the counts. Before the column is laid a folded box is opened and the beat's
;; looks begin again: the next beat takes one tick, and a fold is to be tried.
(func $f_pool (export "f_pool") (param $t f64) (param $h f64) (result i32)
  (local $o i32) (local $nz i32) (local $sz i32) (local $nc i32) (local $k i32) (local $q i32) (local $it i32)
  (local $c i32) (local $c8 i32) (local $st i32) (local $w i32)
  (local $bad0 i64) (local $cm i64) (local $ce i64)
  (local $dz f64) (local $g f64) (local $pamb f64) (local $tv f64) (local $tu f64) (local $top f64) (local $hh f64)
  (local $ks f64) (local $phi f64) (local $pa f64) (local $ma f64) (local $wa f64) (local $kf f64)
  (local $m f64) (local $p f64) (local $v f64) (local $u f64) (local $gzk f64)
  (local.set $o (global.get $FW5))
  (if (i32.ne (i32.load (local.get $o)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.eqz
        (i32.and
          (i32.and (call $p_fin (local.get $t)) (f64.gt (local.get $t) (f64.const 0)))
          (call $p_fin (local.get $h))))
    (then (return (call $f_refuse (i32.const 2)))))
  (call $b_break (i32.const 3))
  (call $b_ended)
  (i32.store offset=0x3C0000 (global.get $BW5) (i32.const 1))  ;; mnext
  (call $b_ask)
  (local.set $nz (i32.load offset=20 (local.get $o)))
  (local.set $sz (i32.load offset=28 (local.get $o)))
  (local.set $nc (i32.load offset=24 (local.get $o)))
  (local.set $dz (f64.load offset=64 (local.get $o)))
  (local.set $pamb (f64.load offset=72 (local.get $o)))
  (local.set $g (f64.load offset=80 (local.get $o)))
  (local.set $bad0 (i64.load offset=224 (local.get $o)))
  ;; the water at T under the medium: tv its volume, tu its energy
  (if (i32.lt_s (call $p_tp (local.get $t) (local.get $pamb)) (i32.const 0))
    (then (return (call $f_refuse (i32.const 5)))))
  (local.set $tv (f64.load offset=168 (global.get $PH5)))  ;; OUT[2]
  (local.set $tu
    (f64.sub (f64.load offset=24 (global.get $PH5))  ;; tph
      (f64.mul (local.get $pamb) (f64.load offset=168 (global.get $PH5)))))
  ;; hh = h held to the box's height; ks = floor(hh/dz), at most nz - 1; phi = hh/dz - ks
  (local.set $top (f64.mul (f64.convert_i32_s (local.get $nz)) (local.get $dz)))
  (local.set $hh (local.get $h))
  (if (f64.lt (local.get $h) (f64.const 0))
    (then (local.set $hh (f64.const 0)))
    (else
      (if (f64.gt (local.get $h) (local.get $top)) (then (local.set $hh (local.get $top))))))
  (local.set $ks (f64.floor (f64.div (local.get $hh) (local.get $dz))))
  (local.set $kf (f64.convert_i32_s (i32.sub (local.get $nz) (i32.const 1))))
  (if (f64.gt (local.get $ks) (local.get $kf)) (then (local.set $ks (local.get $kf))))
  (local.set $phi (f64.sub (f64.div (local.get $hh) (local.get $dz)) (local.get $ks)))
  (local.set $pa (local.get $pamb))
  (local.set $wa (f64.const 1))
  (local.set $k (local.get $nz))
  (block $kd (loop $kl
    (br_if $kd (i32.eqz (local.get $k)))
    (local.set $k (i32.sub (local.get $k) (i32.const 1)))
    (local.set $kf (f64.convert_i32_s (local.get $k)))
    (local.set $cm (i64.const 0))
    (local.set $ce (i64.const 0))
    (local.set $st (i32.const 0))
    (block $laid
      ;; over the water, or a layer with less than a millionth of it: empty
      (br_if $laid (f64.gt (local.get $kf) (local.get $ks)))
      (local.set $w (f64.eq (local.get $kf) (local.get $ks)))
      (br_if $laid (i32.and (local.get $w) (f64.lt (local.get $phi) (f64.const 1e-6))))
      (local.set $gzk (f64.load offset=304 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3)))))
      (if (i32.and (local.get $w)
            (f64.lt (local.get $phi) (f64.sub (f64.const 1) (f64.const 1e-6))))
        (then
          ;; the surface's layer, shared: m = phi/tv; cm = N(m S40); ce = N(m (tu + pamb tv + GZ[k]) S18)
          (local.set $m (f64.div (local.get $phi) (local.get $tv)))
          (local.set $cm (call $f_n (f64.mul (local.get $m) (f64.const 1099511627776))))
          (local.set $ce
            (call $f_n
              (f64.mul
                (f64.mul (local.get $m)
                  (f64.add
                    (f64.add (local.get $tu) (f64.mul (local.get $pamb) (local.get $tv)))
                    (local.get $gzk)))
                (f64.const 262144))))
          (local.set $st (i32.const 1))
          (local.set $ma (local.get $m))
          (local.set $wa (f64.const 1))
          (local.set $pa (local.get $pamb))
          (br $laid)))
      ;; a full layer: p = pA + g dz (0.5/tv + wA mA); four reads, the pressure set again after each but the fourth
      (local.set $p
        (f64.add (local.get $pa)
          (f64.mul (f64.mul (local.get $g) (local.get $dz))
            (f64.add (f64.div (f64.const 0.5) (local.get $tv)) (f64.mul (local.get $wa) (local.get $ma))))))
      (local.set $it (i32.const 0))
      (block $rd (loop $rl
        (br_if $rd (i32.ge_u (local.get $it) (i32.const 4)))
        (if (i32.lt_s (call $p_tp (local.get $t) (local.get $p)) (i32.const 0))
          (then
            (i64.store offset=224 (local.get $o) (local.get $bad0))  ;; bad, as it was
            (return (call $f_refuse (i32.const 5)))))
        (local.set $v (f64.load offset=168 (global.get $PH5)))
        (local.set $u
          (f64.sub (f64.load offset=24 (global.get $PH5))
            (f64.mul (local.get $p) (f64.load offset=168 (global.get $PH5)))))
        (if (i32.lt_u (local.get $it) (i32.const 3))
          (then
            (local.set $p
              (f64.add (local.get $pa)
                (f64.mul (f64.mul (local.get $g) (local.get $dz))
                  (f64.add (f64.div (f64.const 0.5) (local.get $v)) (f64.mul (local.get $wa) (local.get $ma))))))))
        (local.set $it (i32.add (local.get $it) (i32.const 1)))
        (br $rl)))
      ;; m = 1.0/v; cm = N(m S40); ce = N(m (u + GZ[k]) S18)
      (local.set $m (f64.div (f64.const 1) (local.get $v)))
      (local.set $cm (call $f_n (f64.mul (local.get $m) (f64.const 1099511627776))))
      (local.set $ce
        (call $f_n
          (f64.mul (f64.mul (local.get $m) (f64.add (local.get $u) (local.get $gzk))) (f64.const 262144))))
      (local.set $st (i32.const 2))
      (local.set $pa (local.get $p))
      (local.set $ma (local.get $m))
      (local.set $wa (f64.const 0.5)))
    (i64.store offset=1128 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3))) (local.get $cm))
    (i64.store offset=1344 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3))) (local.get $ce))
    (i32.store8 offset=1560 (i32.add (local.get $o) (local.get $k)) (local.get $st))
    (br $kl)))
  ;; the column into every composite of its layer
  (local.set $k (i32.const 0))
  (block $ld (loop $ll
    (br_if $ld (i32.ge_u (local.get $k) (local.get $nz)))
    (local.set $cm (i64.load offset=1128 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3)))))
    (local.set $ce (i64.load offset=1344 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3)))))
    (local.set $st (i32.load8_u offset=1560 (i32.add (local.get $o) (local.get $k))))
    (local.set $q (i32.const 0))
    (block $qd (loop $ql
      (br_if $qd (i32.ge_u (local.get $q) (local.get $sz)))
      (i64.store (i32.add (global.get $aM) (local.get $c8)) (local.get $cm))
      (i64.store (i32.add (global.get $aE) (local.get $c8)) (local.get $ce))
      (i32.store8 (i32.add (global.get $aST) (local.get $c)) (local.get $st))
      (f64.store (i32.add (global.get $aVS) (local.get $c8)) (local.get $tv))
      (i32.store (i32.add (global.get $aELV) (i32.shl (local.get $c) (i32.const 2))) (i32.const -1))
      (i32.store (i32.add (global.get $aELP) (i32.shl (local.get $c) (i32.const 2))) (i32.const -1))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
      (local.set $q (i32.add (local.get $q) (i32.const 1)))
      (br $ql)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $ll)))
  (call $m_zero (global.get $aPX) (i32.shl (call $f_nf (i32.const 0)) (i32.const 3)))
  (call $m_zero (global.get $aPY) (i32.shl (call $f_nf (i32.const 1)) (i32.const 3)))
  (call $m_zero (global.get $aPZ) (i32.shl (call $f_nf (i32.const 2)) (i32.const 3)))
  (call $f_vel)
  (call $f_read)
  (call $f_vel)
  ;; every account is 0; the bases are the stores' sums
  (call $m_zero (i32.add (local.get $o) (i32.const 520)) (i32.const 528))
  (local.set $k (i32.const 0))
  (block $bd (loop $bl
    (br_if $bd (i32.ge_u (local.get $k) (i32.const 5)))
    (call $f_sums (local.get $k))
    (i64.store offset=1048 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 4))) (global.get $fLo))
    (i64.store offset=1056 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 4))) (global.get $fHi))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $bl)))
  (i32.const 0))

;; $f_drain(a, p, n): each of the n momenta at p goes to account a, and the face holds none.
(func $f_drain (param $a i32) (param $p i32) (param $n i32)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (i32.shl (local.get $n) (i32.const 3))))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
    (call $f_add (local.get $a) (i64.load (local.get $p)))
    (i64.store (local.get $p) (i64.const 0))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br $l))))

;; f_settle(steps, speed) -> i32: steps ticks of cfl/(speed kk) with every level face held and every z face
;; damped; then the time and the ticks are what they were, every face's momentum goes to tp, and the
;; velocities are formed. 3 unless steps >= 0; 2 unless speed is finite and over 0. A fold is to be tried.
(func $f_settle (export "f_settle") (param $steps i32) (param $speed f64) (result i32)
  (local $o i32) (local $i i32) (local $t0 f64) (local $n0 i64) (local $dt f64)
  (local.set $o (global.get $FW5))
  (if (i32.ne (i32.load (local.get $o)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.lt_s (local.get $steps) (i32.const 0))
    (then (return (call $f_refuse (i32.const 3)))))
  (if (i32.eqz (i32.and (call $p_fin (local.get $speed)) (f64.gt (local.get $speed) (f64.const 0))))
    (then (return (call $f_refuse (i32.const 2)))))
  (local.set $t0 (f64.load offset=112 (local.get $o)))
  (local.set $n0 (i64.load offset=192 (local.get $o)))
  (local.set $dt
    (f64.div (f64.const 0.45) (f64.mul (local.get $speed) (f64.load offset=104 (local.get $o)))))
  (i32.store offset=36 (local.get $o) (i32.const 1))  ;; hold
  (f64.store offset=128 (local.get $o) (f64.const 0.05))  ;; damp
  (block $d (loop $l
    (br_if $d (i32.ge_s (local.get $i) (local.get $steps)))
    (call $f_tick1 (local.get $dt))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (i32.store offset=36 (local.get $o) (i32.const 0))
  (f64.store offset=128 (local.get $o) (f64.const 0))
  (f64.store offset=112 (local.get $o) (local.get $t0))
  (i64.store offset=192 (local.get $o) (local.get $n0))
  (call $f_drain (i32.const 29) (global.get $aPX) (call $f_nf (i32.const 0)))  ;; tp[0]
  (call $f_drain (i32.const 30) (global.get $aPY) (call $f_nf (i32.const 1)))  ;; tp[1]
  (call $f_drain (i32.const 31) (global.get $aPZ) (call $f_nf (i32.const 2)))  ;; tp[2]
  (call $f_vel)
  (call $b_ask)
  (i32.const 0))

;; f_dt() -> f64: the tick the fastest signal allows, cfl/((sig > sfloor ? sig : sfloor) kk). 0.0 with no box.
(func $f_dt (export "f_dt") (result f64)
  (local $s f64)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (f64.const 0))))
  (local.set $s (f64.load offset=160 (global.get $FW5)))
  (f64.div (f64.const 0.45)
    (f64.mul
      (select (local.get $s) (f64.const 300) (f64.gt (local.get $s) (f64.const 300)))
      (f64.load offset=104 (global.get $FW5)))))

;; f_tick(dt) -> i32: one tick of dt. 2 unless dt is finite and over 0.
(func $f_tick (export "f_tick") (param $dt f64) (result i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.eqz (i32.and (call $p_fin (local.get $dt)) (f64.gt (local.get $dt) (f64.const 0))))
    (then (return (call $f_refuse (i32.const 2)))))
  (call $f_tick1 (local.get $dt))
  (i32.const 0))

;; f_ticks(n) -> i32: n ticks, each of f_dt(). 3 unless n >= 0. Returns n.
(func $f_ticks (export "f_ticks") (param $n i32) (result i32)
  (local $i i32)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (call $f_refuse (i32.const 4)))))
  (if (i32.lt_s (local.get $n) (i32.const 0))
    (then (return (call $f_refuse (i32.const 3)))))
  (block $d (loop $l
    (br_if $d (i32.ge_s (local.get $i) (local.get $n)))
    (call $f_tick1 (call $f_dt))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (local.get $n))

;; ---------------------------------------------------------------------------------------------
;; the readings (B12). None refuses; with no box laid, or an index outside its range, each reads 0, but
;; f_refusals, f_why and f_base. While a box is folded f_count, f_acc and f_book give the whole box's.

;; f_time() -> f64: the time the ticks have run.
(func $f_time (export "f_time") (result f64)
  (if (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
    (then (return (f64.const 0))))
  (f64.load offset=112 (global.get $FW5)))

;; f_count(i) -> i64: 0 ticks, 1 off (reads off the sheet), 2 guards, 3 isoFail, 4 bad (amounts refused).
(func $f_count (export "f_count") (param $i i32) (result i64)
  (if (i32.or (i32.ne (i32.load (global.get $FW5)) (i32.const 1)) (i32.gt_u (local.get $i) (i32.const 4)))
    (then (return (i64.const 0))))
  (call $b_count (local.get $i)))

;; f_acc(i, w) -> i64: word w of account i, 0 the low one.
(func $f_acc (export "f_acc") (param $i i32) (param $w i32) (result i64)
  (if (i32.or (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
        (i32.or (i32.gt_u (local.get $i) (i32.const 32)) (i32.gt_u (local.get $w) (i32.const 1))))
    (then (return (i64.const 0))))
  (call $b_acc (local.get $i))
  (select (global.get $fHi) (global.get $fLo) (local.get $w)))

;; f_book(i, w) -> i64: word w of ledger i, summed in 128 bits.
(func $f_book (export "f_book") (param $i i32) (param $w i32) (result i64)
  (if (i32.or (i32.ne (i32.load (global.get $FW5)) (i32.const 1))
        (i32.or (i32.gt_u (local.get $i) (i32.const 4)) (i32.gt_u (local.get $w) (i32.const 1))))
    (then (return (i64.const 0))))
  (call $b_book (local.get $i))
  (select (global.get $fHi) (global.get $fLo) (local.get $w)))

;; f_digest() -> i64: 0 with no box laid. A folded box is opened first.
;; FNV-1a 64 over, in turn: M and E of every composite; PX, PY and PZ of
;; every face, the walls' with them; ST, then SET, a byte each; ELV, then ELP; PHI, VS, VW, T; the 33 accounts,
;; low word then high; then time, ticks, pamb, g, gx, gy, QV, off, guards, isoFail, bad, sig.
(func $f_digest (export "f_digest") (result i64)
  (local $o i32) (local $nc i32) (local $n8 i32) (local $h i64)
  (local.set $o (global.get $FW5))
  (if (i32.ne (i32.load (local.get $o)) (i32.const 1))
    (then (return (i64.const 0))))
  (call $b_break (i32.const 3))
  (local.set $nc (i32.load offset=24 (local.get $o)))
  (local.set $n8 (i32.shl (local.get $nc) (i32.const 3)))
  (local.set $h (call $m_fnv_on (i64.const 0xcbf29ce484222325) (global.get $aM) (local.get $n8)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $aE) (local.get $n8)))
  (local.set $h
    (call $m_fnv_on (local.get $h) (global.get $aPX) (i32.shl (call $f_nf (i32.const 0)) (i32.const 3))))
  (local.set $h
    (call $m_fnv_on (local.get $h) (global.get $aPY) (i32.shl (call $f_nf (i32.const 1)) (i32.const 3))))
  (local.set $h
    (call $m_fnv_on (local.get $h) (global.get $aPZ) (i32.shl (call $f_nf (i32.const 2)) (i32.const 3))))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $aST) (local.get $nc)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $aSET) (local.get $nc)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $aELV) (i32.shl (local.get $nc) (i32.const 2))))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $aELP) (i32.shl (local.get $nc) (i32.const 2))))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $aPHI) (local.get $n8)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $aVS) (local.get $n8)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $aVW) (local.get $n8)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $aT) (local.get $n8)))
  (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $o) (i32.const 520)) (i32.const 528)))
  (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $o) (i32.const 112)) (i32.const 8)))  ;; time
  (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $o) (i32.const 192)) (i32.const 8)))  ;; ticks
  (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $o) (i32.const 72)) (i32.const 32)))  ;; pamb, g, gx, gy
  (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $o) (i32.const 184)) (i32.const 8)))  ;; QV
  (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $o) (i32.const 200)) (i32.const 32)))  ;; off, guards, isoFail, bad
  (call $m_fnv_on (local.get $h) (i32.add (local.get $o) (i32.const 160)) (i32.const 8)))  ;; sig

;; f_refusals() -> i32: the refusals counted.   f_why() -> i32: the last refusal's code.
;; f_base() -> i32: where the flow's words stand.
(func $f_refusals (export "f_refusals") (result i32) (i32.load offset=4 (global.get $FW5)))
(func $f_why (export "f_why") (result i32) (i32.load offset=8 (global.get $FW5)))
(func $f_base (export "f_base") (result i32) (global.get $FW5))
