;; =====================================================================================================
;; 97g_lag4.wat -- tier S4g, the electrons' lag behind the nuclei.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The electrons of a molecule are solved with its nuclei standing still. A nucleus that moves drags its electrons
;;   along, and their following costs a little energy, less for a heavier nucleus. The kernel moves each nucleus a
;;   small step to each side, solves the electrons at both places, and reads how far the two answers stand apart.
;;
;; WHY IT EXISTS.
;;   Law 7 leaves this energy out, and it binds a pair of waters a little more (briefs/LAG.md, parts 1 and 2;
;;   issue 551). The tests are G1 to G7 of the brief. Declared: the atomic mass constant in electron masses,
;;   1822.888486209 (CODATA 2018), and the counts 1 and 16. No measured number of water is read.
;;
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat.
;; LEAN. WordCost.lean, `count_when_no_share`: a nucleus's mass is its count of words.
;;
;; SPEC.    engine/kernel/briefs/LAG.md, B2 to B5.
;; REFEREE. engine/crates/holon-kernel-ref/src/lim4/lag4.rs, `Lag4`. Bit for bit; its head tells every operation.
;;
;; MEMORY IT OWNS. $G4G, $GKEPT4G, $GS4G, $GX4G, $GM4G and $GT4G of src_s4g/00_memory.wat. It writes a nucleus's
;;   place in $NUC4B for the time of a move and puts it back.
;;
;; CALLS.     $b_refuse, $b_zero, $b_copy, $b_exp, $b_dot and $b_solves of 97b_wide4.wat.
;; CALLED BY. no other fragment.
;; EXPORTS.   g_step, g_kind, g_one, g_keep, g_meet, g_lag, g_body, g_part, g_whole, g_energy, g_det, g_nuclei,
;;            g_solves, g_size, g_over, g_kinetic, g_stage.
;; CERTIFIED. engine/kernel/S4G_RESULTS.md; pins4g.json; gate4g.mjs, plants4g.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every sum starts from +0.0 and gains its terms one after another in the order the referee's head tells. A
;;   place that a move takes stands again, by its bits, when the move ends, refused or not. A refused call writes no
;;   part and no body. No solve takes another's columns: each is a call of $b_solves with a list of one.
;;
;; CONSTANTS.
;;   pi. 48, $b_END: a pair of Gaussians past it is left out. 0x442211: each side alone, a byte a solve, as
;;   $b_solves takes it. 320 and 32: the bytes of a side and of a nucleus in $NUC4B. 0x740, 0xD10 and 0xD20: the
;;   factors, the terms and the powers of a component in $TAB4B.
;; =====================================================================================================

(global $g_PI f64 (f64.const 0x1.921fb54442d18p+1))
(global $g_U  f64 (f64.const 1822.888486209))

;; $g_h() -> f64: the step in bohr, 2^-k, k @0 of $G4G, 7 where it is 0 (referee `Lag4::h`).
(func $g_h (result f64)
  (local $k i32)
  (local.set $k (i32.load offset=0 (global.get $G4G)))
  (if (i32.eqz (local.get $k)) (then (local.set $k (i32.const 7))))
  (f64.reinterpret_i64
    (i64.shl (i64.extend_i32_u (i32.sub (i32.const 1023) (local.get $k))) (i64.const 52))))

;; $g_step(k) (export "g_step"): the step is 2^-k bohr, k from 3 to 12; any other k is 7 (referee `Lag4::step`).
(func $g_step (export "g_step") (param $k i32)
  (if (i32.or (i32.lt_s (local.get $k) (i32.const 3)) (i32.gt_s (local.get $k) (i32.const 12)))
    (then (local.set $k (i32.const 7))))
  (i32.store offset=0 (global.get $G4G) (local.get $k)))

;; $g_kind(z, m) (export "g_kind"): the mass of every hydrogen, z = 1, or of every oxygen, any other z, in electron
;; masses; not over 0, the count's (referee `Lag4::mass`).
(func $g_kind (export "g_kind") (param $z i32) (param $m f64)
  (f64.store offset=32
    (i32.add (global.get $G4G) (i32.shl (i32.ne (local.get $z) (i32.const 1)) (i32.const 3)))
    (local.get $m)))

;; $g_one(m, mass) (export "g_one"): the mass of nucleus m of the solves to come, 0 to 29; not over 0, its kind's
;; stands (referee `Lag4::mass_one`).
(func $g_one (export "g_one") (param $m i32) (param $mass f64)
  (if (i32.lt_u (local.get $m) (i32.const 30))
    (then
      (f64.store offset=256 (i32.add (global.get $G4G) (i32.shl (local.get $m) (i32.const 3)))
        (local.get $mass)))))

;; $g_keep() (export "g_keep"): the places and the filled orbitals of the solve in hand are kept (referee
;; `Lag4::keep`).
;; Reads the sizes @640 to @668 of $H4B, $IN4B and $ORB4B. Writes @12 to @20 and @76 of $G4G, the kept places and
;; $GKEPT4G.
(func $g_keep (export "g_keep")
  (local $g i32) (local $h i32) (local $n8 i32) (local $st8 i32) (local $full i32) (local $nuc i32)
  (local $p i32) (local $i i32) (local $to i32) (local $from i32) (local $end i32)
  (local.set $g (global.get $G4G))
  (local.set $h (global.get $H4B))
  (local.set $n8 (i32.shl (i32.load offset=648 (local.get $h)) (i32.const 3)))
  (local.set $st8 (i32.shl (i32.load offset=652 (local.get $h)) (i32.const 3)))
  (local.set $full (i32.add (i32.load offset=664 (local.get $h)) (i32.load offset=668 (local.get $h))))
  (local.set $nuc (i32.load offset=640 (local.get $h)))
  (i32.store offset=12 (local.get $g) (i32.load offset=648 (local.get $h)))
  (i32.store offset=16 (local.get $g) (local.get $full))
  (i32.store offset=20 (local.get $g) (local.get $nuc))
  ;; one pass a nucleus: its three places
  (local.set $from (global.get $IN4B))
  (local.set $end (i32.add (local.get $from) (i32.shl (local.get $nuc) (i32.const 5))))
  (local.set $to (i32.add (local.get $g) (i32.const 1280)))
  (block $done (loop $nucleus
    (br_if $done (i32.ge_u (local.get $from) (local.get $end)))
    (f64.store offset=0 (local.get $to) (f64.load offset=0 (local.get $from)))
    (f64.store offset=8 (local.get $to) (f64.load offset=8 (local.get $from)))
    (f64.store offset=16 (local.get $to) (f64.load offset=16 (local.get $from)))
    (local.set $to (i32.add (local.get $to) (i32.const 24)))
    (local.set $from (i32.add (local.get $from) (i32.const 32)))
    (br $nucleus)))
  ;; one pass a filled orbital, inside it one a function
  (local.set $to (global.get $GKEPT4G))
  (block $done (loop $orbital
    (br_if $done (i32.ge_u (local.get $p) (local.get $full)))
    (local.set $from (i32.add (global.get $ORB4B) (i32.mul (local.get $p) (local.get $st8))))
    (local.set $i (i32.const 0))
    (block $row (loop $member
      (br_if $row (i32.ge_u (local.get $i) (local.get $n8)))
      (f64.store (local.get $to) (f64.load (i32.add (local.get $from) (local.get $i))))
      (local.set $to (i32.add (local.get $to) (i32.const 8)))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br $member)))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (br $orbital)))
  (i32.store offset=76 (local.get $g) (i32.mul (local.get $full) (local.get $n8))))

;; $g_lay_over(): the overlap of the functions at the kept places with the functions where the nuclei stand (LAG.md
;; B4; referee `Lag4::lay_over`).
;; Reads $SHL4B, $IN4B, the kept places, the shells' numbers and the components' tables. Writes $GS4G, @72 of $G4G
;; and $GT4G.
;; Must not break: the order of the shells, the Gaussians, the components, the terms and the functions along the
;; radius; the grouping of every product; a pair of Gaussians past $b_END left out.
(func $g_lay_over
  (local $h i32) (local $n i32) (local $a i32) (local $b i32) (local $send i32)
  (local $ka i32) (local $kb i32) (local $la i32) (local $lb i32) (local $nca i32) (local $ncb i32)
  (local $na i32) (local $nb i32) (local $xa i32) (local $xb i32) (local $wa i32) (local $wb i32)
  (local $fa i32) (local $fb i32) (local $ra i32) (local $rb i32)
  (local $i i32) (local $j i32) (local $d i32) (local $pi i32) (local $pj i32)
  (local $ma i32) (local $mb i32) (local $ca i32) (local $cb i32) (local $ta i32) (local $tb i32)
  (local $qa i32) (local $qb i32) (local $at i32) (local $x i32) (local $wa9 i32) (local $wb9 i32)
  (local $abx f64) (local $aby f64) (local $abz f64) (local $ab f64) (local $r2 f64)
  (local $ea f64) (local $eb f64) (local $ip f64) (local $tt f64) (local $hh f64) (local $q f64) (local $cc f64)
  (local $pa f64) (local $pb f64) (local $v f64) (local $gg f64) (local $c f64)
  (local.set $h (global.get $H4B))
  (local.set $n (i32.load offset=648 (local.get $h)))
  (local.set $i (i32.shl (i32.mul (local.get $n) (local.get $n)) (i32.const 3)))
  (i32.store offset=72 (global.get $G4G) (local.get $i))
  (call $b_zero (global.get $GS4G) (i32.and (i32.add (local.get $i) (i32.const 15)) (i32.const -16)))
  (local.set $send (i32.add (global.get $SHL4B) (i32.shl (i32.load offset=644 (local.get $h)) (i32.const 4))))
  (local.set $a (global.get $SHL4B))
  ;; one pass a shell at the kept places
  (block $adone (loop $ashell
    (br_if $adone (i32.ge_u (local.get $a) (local.get $send)))
    (local.set $ka (i32.load offset=4 (local.get $a)))
    (local.set $la (i32.load offset=0 (local.get $ka)))
    (local.set $nca (i32.load offset=4 (local.get $ka)))
    (local.set $na (i32.load offset=8 (local.get $ka)))
    (local.set $xa (i32.load offset=12 (local.get $a)))
    (local.set $fa (i32.load offset=8 (local.get $a)))
    (local.set $wa (i32.add (i32.shl (local.get $la) (i32.const 1)) (i32.const 1)))
    (local.set $ra
      (i32.add (i32.add (global.get $G4G) (i32.const 1280))
        (i32.mul
          (i32.shr_u (i32.sub (i32.load offset=0 (local.get $a)) (global.get $IN4B)) (i32.const 5))
          (i32.const 24))))
    (local.set $b (global.get $SHL4B))
    ;; one pass a shell where the nuclei stand
    (loop $bshell
      (local.set $kb (i32.load offset=4 (local.get $b)))
      (local.set $lb (i32.load offset=0 (local.get $kb)))
      (local.set $ncb (i32.load offset=4 (local.get $kb)))
      (local.set $nb (i32.load offset=8 (local.get $kb)))
      (local.set $xb (i32.load offset=12 (local.get $b)))
      (local.set $fb (i32.load offset=8 (local.get $b)))
      (local.set $wb (i32.add (i32.shl (local.get $lb) (i32.const 1)) (i32.const 1)))
      (local.set $rb (i32.load offset=0 (local.get $b)))
      (local.set $abx (f64.sub (f64.load offset=0 (local.get $ra)) (f64.load offset=0 (local.get $rb))))
      (local.set $aby (f64.sub (f64.load offset=8 (local.get $ra)) (f64.load offset=8 (local.get $rb))))
      (local.set $abz (f64.sub (f64.load offset=16 (local.get $ra)) (f64.load offset=16 (local.get $rb))))
      (local.set $r2
        (f64.add
          (f64.add (f64.mul (local.get $abx) (local.get $abx)) (f64.mul (local.get $aby) (local.get $aby)))
          (f64.mul (local.get $abz) (local.get $abz))))
      (local.set $i (i32.const 0))
      ;; one pass a Gaussian of the first, inside it one a Gaussian of the second
      (loop $first
        (local.set $ea (f64.load (i32.add (local.get $xa) (i32.shl (local.get $i) (i32.const 3)))))
        (local.set $j (i32.const 0))
        (loop $second
          (local.set $eb (f64.load (i32.add (local.get $xb) (i32.shl (local.get $j) (i32.const 3)))))
          (local.set $ip (f64.div (f64.const 1.0) (f64.add (local.get $ea) (local.get $eb))))
          (local.set $tt
            (f64.mul (f64.mul (local.get $ea) (f64.mul (local.get $eb) (local.get $ip))) (local.get $r2)))
          (if (f64.le (local.get $tt) (global.get $b_END))
            (then
              (local.set $hh (f64.mul (f64.const 0.5) (local.get $ip)))
              (local.set $q (f64.mul (global.get $g_PI) (local.get $ip)))
              (local.set $cc
                (f64.mul
                  (f64.mul (local.get $q) (f64.sqrt (local.get $q)))
                  (call $b_exp (f64.neg (local.get $tt)))))
              ;; the powers' table, one pass an axis
              (local.set $d (i32.const 0))
              (loop $axis
                (local.set $ab (local.get $abx))
                (if (i32.eq (local.get $d) (i32.const 1)) (then (local.set $ab (local.get $aby))))
                (if (i32.eq (local.get $d) (i32.const 2)) (then (local.set $ab (local.get $abz))))
                (local.set $pa (f64.neg (f64.mul (f64.mul (local.get $eb) (local.get $ip)) (local.get $ab))))
                (local.set $pb (f64.mul (f64.mul (local.get $ea) (local.get $ip)) (local.get $ab)))
                (local.set $x (i32.add (global.get $GT4G) (i32.mul (local.get $d) (i32.const 200))))
                (f64.store (local.get $x) (f64.const 1.0))
                ;; x(i, 0), a row forty bytes under the next
                (local.set $pi (i32.const 1))
                (block $idone (loop $ipow
                  (br_if $idone (i32.gt_u (local.get $pi) (local.get $la)))
                  (local.set $at (i32.add (local.get $x) (i32.mul (local.get $pi) (i32.const 40))))
                  (local.set $v (f64.mul (local.get $pa) (f64.load (i32.sub (local.get $at) (i32.const 40)))))
                  (if (i32.gt_u (local.get $pi) (i32.const 1))
                    (then
                      (local.set $v
                        (f64.add (local.get $v)
                          (f64.mul
                            (f64.mul (local.get $hh)
                              (f64.convert_i32_u (i32.sub (local.get $pi) (i32.const 1))))
                            (f64.load (i32.sub (local.get $at) (i32.const 80))))))))
                  (f64.store (local.get $at) (local.get $v))
                  (local.set $pi (i32.add (local.get $pi) (i32.const 1)))
                  (br $ipow)))
                ;; x(i, j) from j = 1 on
                (local.set $pj (i32.const 1))
                (block $jdone (loop $jpow
                  (br_if $jdone (i32.gt_u (local.get $pj) (local.get $lb)))
                  (local.set $pi (i32.const 0))
                  (loop $each
                    (local.set $at
                      (i32.add (local.get $x)
                        (i32.add (i32.mul (local.get $pi) (i32.const 40)) (i32.shl (local.get $pj) (i32.const 3)))))
                    (local.set $v (f64.mul (local.get $pb) (f64.load (i32.sub (local.get $at) (i32.const 8)))))
                    (if (local.get $pi)
                      (then
                        (local.set $v
                          (f64.add (local.get $v)
                            (f64.mul
                              (f64.mul (local.get $hh) (f64.convert_i32_u (local.get $pi)))
                              (f64.load (i32.sub (local.get $at) (i32.const 48))))))))
                    (if (i32.gt_u (local.get $pj) (i32.const 1))
                      (then
                        (local.set $v
                          (f64.add (local.get $v)
                            (f64.mul
                              (f64.mul (local.get $hh)
                                (f64.convert_i32_u (i32.sub (local.get $pj) (i32.const 1))))
                              (f64.load (i32.sub (local.get $at) (i32.const 16))))))))
                    (f64.store (local.get $at) (local.get $v))
                    (br_if $each
                      (i32.le_u (local.tee $pi (i32.add (local.get $pi) (i32.const 1))) (local.get $la))))
                  (local.set $pj (i32.add (local.get $pj) (i32.const 1)))
                  (br $jpow)))
                (br_if $axis (i32.lt_u (local.tee $d (i32.add (local.get $d) (i32.const 1))) (i32.const 3))))
              ;; one pass a component of the first, inside it one a component of the second
              (local.set $ma (i32.const 0))
              (loop $acomp
                (local.set $ca (i32.add (i32.mul (local.get $la) (local.get $la)) (local.get $ma)))
                (local.set $wa9 (i32.add (global.get $TAB4B) (i32.mul (local.get $ca) (i32.const 9))))
                (local.set $mb (i32.const 0))
                (loop $bcomp
                  (local.set $cb (i32.add (i32.mul (local.get $lb) (local.get $lb)) (local.get $mb)))
                  (local.set $wb9 (i32.add (global.get $TAB4B) (i32.mul (local.get $cb) (i32.const 9))))
                  (local.set $gg (f64.const 0.0))
                  (local.set $ta (i32.const 0))
                  ;; one pass a term of the first, inside it one a term of the second
                  (loop $aterm
                    (local.set $tb (i32.const 0))
                    (loop $bterm
                      (local.set $c
                        (f64.mul
                          (f64.load offset=0x740
                            (i32.add (global.get $TAB4B)
                              (i32.add
                                (i32.mul (local.get $ca) (i32.const 24))
                                (i32.shl (local.get $ta) (i32.const 3)))))
                          (f64.load offset=0x740
                            (i32.add (global.get $TAB4B)
                              (i32.add
                                (i32.mul (local.get $cb) (i32.const 24))
                                (i32.shl (local.get $tb) (i32.const 3)))))))
                      ;; the three powers of each term: a row of the table is forty bytes, a number eight
                      (local.set $pi (i32.add (local.get $wa9) (i32.mul (local.get $ta) (i32.const 3))))
                      (local.set $pj (i32.add (local.get $wb9) (i32.mul (local.get $tb) (i32.const 3))))
                      (local.set $v
                        (f64.mul
                          (f64.mul
                            (f64.load offset=0
                              (i32.add (global.get $GT4G)
                                (i32.add
                                  (i32.mul (i32.load8_u offset=0xD20 (local.get $pi)) (i32.const 40))
                                  (i32.shl (i32.load8_u offset=0xD20 (local.get $pj)) (i32.const 3)))))
                            (f64.load offset=200
                              (i32.add (global.get $GT4G)
                                (i32.add
                                  (i32.mul (i32.load8_u offset=0xD21 (local.get $pi)) (i32.const 40))
                                  (i32.shl (i32.load8_u offset=0xD21 (local.get $pj)) (i32.const 3))))))
                          (f64.load offset=400
                            (i32.add (global.get $GT4G)
                              (i32.add
                                (i32.mul (i32.load8_u offset=0xD22 (local.get $pi)) (i32.const 40))
                                (i32.shl (i32.load8_u offset=0xD22 (local.get $pj)) (i32.const 3)))))))
                      (local.set $gg (f64.add (local.get $gg) (f64.mul (local.get $c) (local.get $v))))
                      (br_if $bterm
                        (i32.lt_u (local.tee $tb (i32.add (local.get $tb) (i32.const 1)))
                          (i32.load8_u offset=0xD10 (i32.add (global.get $TAB4B) (local.get $cb))))))
                    (br_if $aterm
                      (i32.lt_u (local.tee $ta (i32.add (local.get $ta) (i32.const 1)))
                        (i32.load8_u offset=0xD10 (i32.add (global.get $TAB4B) (local.get $ca))))))
                  ;; the functions along the radius
                  (local.set $qa (i32.const 0))
                  (loop $arad
                    (local.set $qb (i32.const 0))
                    (loop $brad
                      (local.set $c
                        (f64.mul
                          (f64.mul
                            (f64.load
                              (i32.add (local.get $xa)
                                (i32.shl
                                  (i32.add
                                    (i32.mul (local.get $na) (i32.add (local.get $qa) (i32.const 1)))
                                    (local.get $i))
                                  (i32.const 3))))
                            (f64.load
                              (i32.add (local.get $xb)
                                (i32.shl
                                  (i32.add
                                    (i32.mul (local.get $nb) (i32.add (local.get $qb) (i32.const 1)))
                                    (local.get $j))
                                  (i32.const 3)))))
                          (local.get $cc)))
                      (local.set $at
                        (i32.add (global.get $GS4G)
                          (i32.shl
                            (i32.add
                              (i32.mul (local.get $n)
                                (i32.add
                                  (i32.add (local.get $fa) (i32.mul (local.get $qa) (local.get $wa)))
                                  (local.get $ma)))
                              (i32.add
                                (i32.add (local.get $fb) (i32.mul (local.get $qb) (local.get $wb)))
                                (local.get $mb)))
                            (i32.const 3))))
                      (f64.store (local.get $at)
                        (f64.add (f64.load (local.get $at)) (f64.mul (local.get $c) (local.get $gg))))
                      (br_if $brad
                        (i32.lt_u (local.tee $qb (i32.add (local.get $qb) (i32.const 1))) (local.get $ncb))))
                    (br_if $arad
                      (i32.lt_u (local.tee $qa (i32.add (local.get $qa) (i32.const 1))) (local.get $nca))))
                  (br_if $bcomp (i32.lt_u (local.tee $mb (i32.add (local.get $mb) (i32.const 1))) (local.get $wb))))
                (br_if $acomp (i32.lt_u (local.tee $ma (i32.add (local.get $ma) (i32.const 1))) (local.get $wa))))))
          (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $nb))))
        (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $na))))
      (br_if $bshell (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 16))) (local.get $send))))
    (local.set $a (i32.add (local.get $a) (i32.const 16)))
    (br $ashell))))

;; $g_meet() -> i32 (export "g_meet"): the determinant of the overlap of the kept filled orbitals with those of the
;; solve in hand (LAG.md B4; referee `Lag4::meet`).
;; Result: 1, and det @24 of $G4G; or 0 and a refusal of code 15 where the solve in hand has other functions, filled
;; orbitals or nuclei than the kept one, or no function.
;; Writes $GS4G, $GX4G, $GM4G, @24, @72 and @80 of $G4G.
;; Must not break: each sum from +0.0 in rising order; the pivot is the first of the largest; a row under the pivot
;; loses f times its row in the columns past the pivot's alone.
(func $g_meet (export "g_meet") (result i32)
  (local $g i32) (local $h i32) (local $n i32) (local $st8 i32) (local $full i32) (local $f8 i32)
  (local $i i32) (local $j i32) (local $p i32) (local $q i32) (local $c i32) (local $r i32) (local $best i32)
  (local $s i32) (local $o i32) (local $m i32) (local $to i32) (local $rc i32) (local $rr i32)
  (local $v f64) (local $det f64) (local $pivot f64) (local $f f64)
  (local.set $g (global.get $G4G))
  (local.set $h (global.get $H4B))
  (local.set $n (i32.load offset=648 (local.get $h)))
  (local.set $st8 (i32.shl (i32.load offset=652 (local.get $h)) (i32.const 3)))
  (local.set $full (i32.add (i32.load offset=664 (local.get $h)) (i32.load offset=668 (local.get $h))))
  (if (i32.or
        (i32.or
          (i32.ne (i32.load offset=12 (local.get $g)) (local.get $n))
          (i32.ne (i32.load offset=16 (local.get $g)) (local.get $full)))
        (i32.or
          (i32.ne (i32.load offset=20 (local.get $g)) (i32.load offset=640 (local.get $h)))
          (i32.eqz (local.get $n))))
    (then (return (call $b_refuse (i32.const 15) (i32.const 0)))))
  (call $g_lay_over)
  (local.set $f8 (i32.shl (local.get $full) (i32.const 3)))
  ;; x(i, q): one pass a function of the kept places, inside it one a standing filled orbital
  (local.set $to (global.get $GX4G))
  (local.set $s (global.get $GS4G))
  (loop $xrow
    (local.set $q (i32.const 0))
    (block $qdone (loop $xcol
      (br_if $qdone (i32.ge_u (local.get $q) (local.get $full)))
      (local.set $o (i32.add (global.get $ORB4B) (i32.mul (local.get $q) (local.get $st8))))
      (local.set $v (f64.const 0.0))
      (local.set $j (i32.const 0))
      (loop $sum
        (local.set $v
          (f64.add (local.get $v)
            (f64.mul
              (f64.load (i32.add (local.get $s) (i32.shl (local.get $j) (i32.const 3))))
              (f64.load (i32.add (local.get $o) (i32.shl (local.get $j) (i32.const 3)))))))
        (br_if $sum (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $n))))
      (f64.store (local.get $to) (local.get $v))
      (local.set $to (i32.add (local.get $to) (i32.const 8)))
      (local.set $q (i32.add (local.get $q) (i32.const 1)))
      (br $xcol)))
    (local.set $s (i32.add (local.get $s) (i32.shl (local.get $n) (i32.const 3))))
    (br_if $xrow (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  ;; m(p, q): one pass a kept filled orbital, inside it one a standing one
  (local.set $m (global.get $GM4G))
  (local.set $to (local.get $m))
  (block $pdone (loop $mrow
    (br_if $pdone (i32.ge_u (local.get $p) (local.get $full)))
    (local.set $o (i32.add (global.get $GKEPT4G) (i32.shl (i32.mul (local.get $p) (local.get $n)) (i32.const 3))))
    (local.set $q (i32.const 0))
    (loop $mcol
      (local.set $s (i32.add (global.get $GX4G) (i32.shl (local.get $q) (i32.const 3))))
      (local.set $v (f64.const 0.0))
      (local.set $i (i32.const 0))
      (loop $sum
        (local.set $v
          (f64.add (local.get $v)
            (f64.mul
              (f64.load (i32.add (local.get $o) (i32.shl (local.get $i) (i32.const 3))))
              (f64.load (i32.add (local.get $s) (i32.mul (local.get $i) (local.get $f8)))))))
        (br_if $sum (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
      (f64.store (local.get $to) (local.get $v))
      (local.set $to (i32.add (local.get $to) (i32.const 8)))
      (br_if $mcol (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $full))))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (br $mrow)))
  ;; the determinant, one pass a column
  (local.set $det (f64.const 1.0))
  (block $ended (loop $column
    (br_if $ended (i32.ge_u (local.get $c) (local.get $full)))
    ;; the pivot's row: the first of the largest at or under the diagonal
    (local.set $best (local.get $c))
    (local.set $r (i32.add (local.get $c) (i32.const 1)))
    (block $rdone (loop $look
      (br_if $rdone (i32.ge_u (local.get $r) (local.get $full)))
      (if (f64.gt
            (f64.abs
              (f64.load
                (i32.add (local.get $m)
                  (i32.add (i32.mul (local.get $r) (local.get $f8)) (i32.shl (local.get $c) (i32.const 3))))))
            (f64.abs
              (f64.load
                (i32.add (local.get $m)
                  (i32.add (i32.mul (local.get $best) (local.get $f8)) (i32.shl (local.get $c) (i32.const 3)))))))
        (then (local.set $best (local.get $r))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $look)))
    (local.set $rc (i32.add (local.get $m) (i32.mul (local.get $c) (local.get $f8))))
    (local.set $rr (i32.add (local.get $m) (i32.mul (local.get $best) (local.get $f8))))
    (local.set $pivot (f64.load (i32.add (local.get $rr) (i32.shl (local.get $c) (i32.const 3)))))
    (if (f64.eq (local.get $pivot) (f64.const 0.0))
      (then
        (local.set $det (f64.const 0.0))
        (br $ended)))
    (if (i32.ne (local.get $best) (local.get $c))
      (then
        ;; the two rows change places, every column of them
        (local.set $q (i32.const 0))
        (loop $swap
          (local.set $v (f64.load (i32.add (local.get $rr) (local.get $q))))
          (f64.store (i32.add (local.get $rr) (local.get $q)) (f64.load (i32.add (local.get $rc) (local.get $q))))
          (f64.store (i32.add (local.get $rc) (local.get $q)) (local.get $v))
          (br_if $swap (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 8))) (local.get $f8))))
        (local.set $det (f64.neg (local.get $det)))))
    (local.set $det (f64.mul (local.get $det) (local.get $pivot)))
    ;; one pass a row under the pivot's
    (local.set $r (i32.add (local.get $c) (i32.const 1)))
    (block $rdone (loop $under
      (br_if $rdone (i32.ge_u (local.get $r) (local.get $full)))
      (local.set $rr (i32.add (local.get $m) (i32.mul (local.get $r) (local.get $f8))))
      (local.set $f
        (f64.div (f64.load (i32.add (local.get $rr) (i32.shl (local.get $c) (i32.const 3)))) (local.get $pivot)))
      (local.set $q (i32.shl (i32.add (local.get $c) (i32.const 1)) (i32.const 3)))
      (block $cdone (loop $past
        (br_if $cdone (i32.ge_u (local.get $q) (local.get $f8)))
        (f64.store (i32.add (local.get $rr) (local.get $q))
          (f64.sub
            (f64.load (i32.add (local.get $rr) (local.get $q)))
            (f64.mul (local.get $f) (f64.load (i32.add (local.get $rc) (local.get $q))))))
        (local.set $q (i32.add (local.get $q) (i32.const 8)))
        (br $past)))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $under)))
    (local.set $c (i32.add (local.get $c) (i32.const 1)))
    (br $column)))
  (f64.store offset=24 (local.get $g) (local.get $det))
  (i32.store offset=80 (local.get $g) (i32.mul (local.get $full) (local.get $f8)))
  (i32.const 1))

;; $g_solve(with, on) -> i32: one solve of the mean field on columns of its own (referee `Lag4::solve`).
;;   with, on: a bit a side, the sides that give functions and those with their electrons.
;; Result: $b_solves' own, 1 or 0 with its refusal. Adds it to the call's solves @8.
(func $g_solve (param $with i32) (param $on i32) (result i32)
  (local $ret i32)
  (local.set $ret
    (call $b_solves
      (i64.extend_i32_u (i32.or (local.get $with) (i32.shl (local.get $on) (i32.const 4))))
      (i32.const 1) (i32.const 0) (i32.const 0)))
  (i32.store offset=8 (global.get $G4G) (i32.add (i32.load offset=8 (global.get $G4G)) (local.get $ret)))
  (local.get $ret))

;; $g_starts(with) -> i32: the starts of sides together, each side of with alone where it stands (referee
;; `Lag4::starts`).
;; Result: 1; or 0 and a solve's refusal. One side alone needs none and solves none.
(func $g_starts (param $with i32) (result i32)
  (if (i32.eqz (i32.and (local.get $with) (i32.sub (local.get $with) (i32.const 1))))
    (then (return (i32.const 1))))
  (if (i32.eqz
        (call $b_solves
          (i64.extend_i32_u (i32.and (i32.const 0x442211) (i32.mul (local.get $with) (i32.const 0x111111))))
          (i32.const 3) (i32.const 0) (i32.const 0)))
    (then (return (i32.const 0))))
  (i32.store offset=8 (global.get $G4G)
    (i32.add (i32.load offset=8 (global.get $G4G)) (i32.popcnt (local.get $with))))
  (i32.const 1))

;; $g_set(with, one, d, mode): the places of a move take a value (referee `Lag4::slope`, its three loops).
;;   one: the address of the one place that moves, or 0 where every nucleus of the sides of with moves along the
;;   axis d. mode: 0 keeps the places as they stand @2048 of $G4G; 1 lays each at what stood plus h; 2 at what stood
;;   less h; 3 at what stood.
(func $g_set (param $with i32) (param $one i32) (param $d i32) (param $mode i32)
  (local $side i32) (local $p i32) (local $end i32) (local $s i32) (local $h f64)
  (local.set $h (call $g_h))
  (local.set $s (i32.add (global.get $G4G) (i32.const 2048)))
  (if (local.get $one)
    (then
      (call $g_put (local.get $one) (local.get $s) (local.get $mode) (local.get $h))
      (return)))
  ;; one pass a side, inside it one a nucleus
  (loop $sides
    (if (i32.and (i32.shr_u (local.get $with) (local.get $side)) (i32.const 1))
      (then
        (local.set $p
          (i32.add
            (i32.add (global.get $NUC4B) (i32.mul (local.get $side) (i32.const 320)))
            (i32.shl (local.get $d) (i32.const 3))))
        (local.set $end
          (i32.add (local.get $p)
            (i32.shl
              (i32.load offset=612 (i32.add (global.get $H4B) (i32.shl (local.get $side) (i32.const 2))))
              (i32.const 5))))
        (block $done (loop $nucleus
          (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
          (call $g_put (local.get $p) (local.get $s) (local.get $mode) (local.get $h))
          (local.set $s (i32.add (local.get $s) (i32.const 8)))
          (local.set $p (i32.add (local.get $p) (i32.const 32)))
          (br $nucleus)))))
    (br_if $sides (i32.lt_u (local.tee $side (i32.add (local.get $side) (i32.const 1))) (i32.const 3)))))

;; $g_put(p, s, mode, h): one place of a move, p, and where it is kept as it stood, s; mode as $g_set has it.
(func $g_put (param $p i32) (param $s i32) (param $mode i32) (param $h f64)
  (if (i32.eqz (local.get $mode))
    (then
      (f64.store (local.get $s) (f64.load (local.get $p)))
      (return)))
  (if (i32.eq (local.get $mode) (i32.const 1))
    (then
      (f64.store (local.get $p) (f64.add (f64.load (local.get $s)) (local.get $h)))
      (return)))
  (if (i32.eq (local.get $mode) (i32.const 2))
    (then
      (f64.store (local.get $p) (f64.sub (f64.load (local.get $s)) (local.get $h)))
      (return)))
  (f64.store (local.get $p) (f64.load (local.get $s))))

;; $g_slope(with, on, one, d) -> i32: the square of the state's slope along a move (LAG.md B4; referee
;; `Lag4::slope`).
;;   with, on: as $g_solve takes them. one, d: the move, as $g_set takes it.
;; Result: 1, and the square @88 of $G4G, (1 - det det) / ((2 h) h); or 0 and a refusal. The places stand again.
(func $g_slope (param $with i32) (param $on i32) (param $one i32) (param $d i32) (result i32)
  (local $ret i32) (local $det f64) (local $h f64)
  (call $g_set (local.get $with) (local.get $one) (local.get $d) (i32.const 0))
  (call $g_set (local.get $with) (local.get $one) (local.get $d) (i32.const 1))
  (if (local.tee $ret (call $g_solve (local.get $with) (local.get $on)))
    (then
      (call $g_keep)
      (call $g_set (local.get $with) (local.get $one) (local.get $d) (i32.const 2))
      (if (local.tee $ret (call $g_solve (local.get $with) (local.get $on)))
        (then (local.set $ret (call $g_meet))))))
  (call $g_set (local.get $with) (local.get $one) (local.get $d) (i32.const 3))
  (if (i32.eqz (local.get $ret)) (then (return (i32.const 0))))
  (local.set $det (f64.load offset=24 (global.get $G4G)))
  (local.set $h (call $g_h))
  (f64.store offset=88 (global.get $G4G)
    (f64.div
      (f64.sub (f64.const 1.0) (f64.mul (local.get $det) (local.get $det)))
      (f64.mul (f64.mul (f64.const 2.0) (local.get $h)) (local.get $h))))
  (i32.const 1))

;; $g_here() -> i32: the sides that hold a nucleus, a bit a side.
(func $g_here (result i32)
  (i32.or
    (i32.or
      (i32.ne (i32.load offset=612 (global.get $H4B)) (i32.const 0))
      (i32.shl (i32.ne (i32.load offset=616 (global.get $H4B)) (i32.const 0)) (i32.const 1)))
    (i32.shl (i32.ne (i32.load offset=620 (global.get $H4B)) (i32.const 0)) (i32.const 2))))

;; $g_lag(with, on) -> i32 (export "g_lag"): every nucleus of the sides of with moved alone along each axis (LAG.md
;; B3; referee `Lag4::lag`).
;;   with, on: a bit a side: the sides that give functions, and those of them with their electrons.
;; Result: 1, with the nuclei @4, their charges @96 and part @512 of $G4G; or 0 and a refusal, 5 where no side of
;; with holds a nucleus or none has its electrons, else a solve's.
(func $g_lag (export "g_lag") (param $with i32) (param $on i32) (result i32)
  (local $g i32) (local $side i32) (local $p i32) (local $end i32) (local $m i32) (local $d i32)
  (local.set $g (global.get $G4G))
  (local.set $with (i32.and (local.get $with) (call $g_here)))
  (local.set $on (i32.and (local.get $on) (local.get $with)))
  (i32.store offset=8 (local.get $g) (i32.const 0))
  (if (i32.or (i32.eqz (local.get $with)) (i32.eqz (local.get $on)))
    (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (if (i32.eqz (call $g_starts (local.get $with))) (then (return (i32.const 0))))
  (call $b_zero (i32.add (local.get $g) (i32.const 2304)) (i32.const 720))
  (call $b_zero (i32.add (local.get $g) (i32.const 3040)) (i32.const 128))
  ;; one pass a side, inside it one a nucleus and its three axes
  (loop $sides
    (if (i32.and (i32.shr_u (local.get $with) (local.get $side)) (i32.const 1))
      (then
        (local.set $p (i32.add (global.get $NUC4B) (i32.mul (local.get $side) (i32.const 320))))
        (local.set $end
          (i32.add (local.get $p)
            (i32.shl
              (i32.load offset=612 (i32.add (global.get $H4B) (i32.shl (local.get $side) (i32.const 2))))
              (i32.const 5))))
        (block $done (loop $nucleus
          (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
          (i32.store offset=3040 (i32.add (local.get $g) (i32.shl (local.get $m) (i32.const 2)))
            (i32.load offset=24 (local.get $p)))
          (local.set $d (i32.const 0))
          (loop $axis
            (if (i32.eqz
                  (call $g_slope (local.get $with) (local.get $on)
                    (i32.add (local.get $p) (i32.shl (local.get $d) (i32.const 3))) (i32.const 0)))
              (then (return (i32.const 0))))
            (f64.store offset=2304
              (i32.add (local.get $g)
                (i32.shl (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $d)) (i32.const 3)))
              (f64.load offset=88 (local.get $g)))
            (br_if $axis (i32.lt_u (local.tee $d (i32.add (local.get $d) (i32.const 1))) (i32.const 3))))
          (local.set $m (i32.add (local.get $m) (i32.const 1)))
          (local.set $p (i32.add (local.get $p) (i32.const 32)))
          (br $nucleus)))))
    (br_if $sides (i32.lt_u (local.tee $side (i32.add (local.get $side) (i32.const 1))) (i32.const 3))))
  (i32.store offset=4 (local.get $g) (local.get $m))
  (call $b_copy (i32.add (local.get $g) (i32.const 96)) (i32.add (local.get $g) (i32.const 3040)) (i32.const 128))
  (call $b_copy (i32.add (local.get $g) (i32.const 512)) (i32.add (local.get $g) (i32.const 2304)) (i32.const 720))
  (i32.const 1))

;; $g_body(with, on) -> i32 (export "g_body"): every nucleus of the sides of with moved together along each axis
;; (LAG.md B3; referee `Lag4::whole_body`).
;; Result: 1, with body @48 of $G4G; or 0 and a refusal, as $g_lag.
(func $g_body (export "g_body") (param $with i32) (param $on i32) (result i32)
  (local $g i32) (local $d i32)
  (local.set $g (global.get $G4G))
  (local.set $with (i32.and (local.get $with) (call $g_here)))
  (local.set $on (i32.and (local.get $on) (local.get $with)))
  (i32.store offset=8 (local.get $g) (i32.const 0))
  (if (i32.or (i32.eqz (local.get $with)) (i32.eqz (local.get $on)))
    (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (if (i32.eqz (call $g_starts (local.get $with))) (then (return (i32.const 0))))
  ;; one pass an axis
  (loop $axis
    (if (i32.eqz (call $g_slope (local.get $with) (local.get $on) (i32.const 0) (local.get $d)))
      (then (return (i32.const 0))))
    (f64.store offset=3168 (i32.add (local.get $g) (i32.shl (local.get $d) (i32.const 3)))
      (f64.load offset=88 (local.get $g)))
    (br_if $axis (i32.lt_u (local.tee $d (i32.add (local.get $d) (i32.const 1))) (i32.const 3))))
  (f64.store offset=48 (local.get $g) (f64.load offset=3168 (local.get $g)))
  (f64.store offset=56 (local.get $g) (f64.load offset=3176 (local.get $g)))
  (f64.store offset=64 (local.get $g) (f64.load offset=3184 (local.get $g)))
  (i32.const 1))

;; $g_energy() -> f64 (export "g_energy"): the lag of the last g_lag by the masses that stand, hartree (LAG.md B4;
;; referee `Lag4::weigh`).
;; Must not break: the sum from +0.0 over the nuclei in rising order; a nucleus's three squares as (x + y) + z, over
;; twice its mass; g_one's mass before its kind's, its kind's before the count's.
(func $g_energy (export "g_energy") (result f64)
  (local $g i32) (local $m i32) (local $n i32) (local $kind i32) (local $p i32)
  (local $mass f64) (local $v f64) (local $sum f64)
  (local.set $g (global.get $G4G))
  (local.set $n (i32.load offset=4 (local.get $g)))
  (block $done (loop $nucleus
    (br_if $done (i32.ge_u (local.get $m) (local.get $n)))
    (local.set $kind
      (i32.ne (i32.load offset=96 (i32.add (local.get $g) (i32.shl (local.get $m) (i32.const 2)))) (i32.const 1)))
    (local.set $mass
      (select (f64.mul (f64.const 16.0) (global.get $g_U)) (global.get $g_U) (local.get $kind)))
    (local.set $v (f64.load offset=32 (i32.add (local.get $g) (i32.shl (local.get $kind) (i32.const 3)))))
    (if (f64.gt (local.get $v) (f64.const 0.0)) (then (local.set $mass (local.get $v))))
    (local.set $v (f64.load offset=256 (i32.add (local.get $g) (i32.shl (local.get $m) (i32.const 3)))))
    (if (f64.gt (local.get $v) (f64.const 0.0)) (then (local.set $mass (local.get $v))))
    (local.set $p (i32.add (local.get $g) (i32.mul (local.get $m) (i32.const 24))))
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.div
          (f64.add
            (f64.add (f64.load offset=512 (local.get $p)) (f64.load offset=520 (local.get $p)))
            (f64.load offset=528 (local.get $p)))
          (f64.mul (f64.const 2.0) (local.get $mass)))))
    (local.set $m (i32.add (local.get $m) (i32.const 1)))
    (br $nucleus)))
  (local.get $sum))

;; g_part(m, d) -> f64 (export): the square of the state's slope where nucleus m of the last g_lag moves along the
;; axis d, 1 / bohr^2; 0 for any other m or d.
(func $g_part (export "g_part") (param $m i32) (param $d i32) (result f64)
  (if (i32.or (i32.ge_u (local.get $m) (i32.const 30)) (i32.ge_u (local.get $d) (i32.const 3)))
    (then (return (f64.const 0.0))))
  (f64.load offset=512
    (i32.add (global.get $G4G)
      (i32.shl (i32.add (i32.mul (local.get $m) (i32.const 3)) (local.get $d)) (i32.const 3)))))

;; g_whole(d) -> f64 (export): the same where every nucleus of the last g_body moves together along the axis d.
(func $g_whole (export "g_whole") (param $d i32) (result f64)
  (if (i32.ge_u (local.get $d) (i32.const 3)) (then (return (f64.const 0.0))))
  (f64.load offset=48 (i32.add (global.get $G4G) (i32.shl (local.get $d) (i32.const 3)))))

;; g_det() -> f64 (export): the last g_meet's determinant.
(func $g_det (export "g_det") (result f64) (f64.load offset=24 (global.get $G4G)))
;; g_nuclei() -> i32 (export): the nuclei of the last g_lag.
(func $g_nuclei (export "g_nuclei") (result i32) (i32.load offset=4 (global.get $G4G)))
;; g_solves() -> i32 (export): the solves of the last g_lag or g_body.
(func $g_solves (export "g_solves") (result i32) (i32.load offset=8 (global.get $G4G)))
;; g_size() -> f64 (export): the step, bohr.
(func $g_size (export "g_size") (result f64) (call $g_h))

;; g_over(i, j) -> f64 (export): the overlap of function i at the kept places with function j where the nuclei
;; stand, of the last g_meet; 0 past the functions of the solve in hand, or where its overlap is not laid.
(func $g_over (export "g_over") (param $i i32) (param $j i32) (result f64)
  (local $n i32)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (if (i32.or
        (i32.or (i32.ge_u (local.get $i) (local.get $n)) (i32.ge_u (local.get $j) (local.get $n)))
        (i32.ne (i32.load offset=72 (global.get $G4G))
          (i32.shl (i32.mul (local.get $n) (local.get $n)) (i32.const 3))))
    (then (return (f64.const 0.0))))
  (f64.load
    (i32.add (global.get $GS4G)
      (i32.shl (i32.add (i32.mul (local.get $n) (local.get $i)) (local.get $j)) (i32.const 3)))))

;; g_kinetic() -> f64 (export): the electrons' kinetic energy in the solve in hand, hartree: the density on stage
;; 2's second triangle (referee `Lag4::kinetic`). 0 where no solve stands.
(func $g_kinetic (export "g_kinetic") (result f64)
  (local $w8 i32)
  (local.set $w8 (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (if (i32.eqz (local.get $w8)) (then (return (f64.const 0.0))))
  (call $b_dot (global.get $DP4B) (i32.add (global.get $ONE4B) (local.get $w8)) (local.get $w8)))

;; $g_stage(k) -> i64 (export "g_stage"): FNV-1a 64 over the bytes of a stage (LAG.md B5; referee `Lag4::stage`).
;;   k: 0 the overlap of the two places, 1 the kept orbitals, 2 the square after the determinant's steps, 3 part.
;;   Any other k, and a stage not laid, gives the offset basis.
(func $g_stage (export "g_stage") (param $k i32) (result i64)
  (local $p i32) (local $end i32) (local $h i64)
  (local.set $h (global.get $b_FNV))
  (if (i32.gt_u (local.get $k) (i32.const 3)) (then (return (local.get $h))))
  (local.set $p (global.get $GS4G))
  (if (i32.eq (local.get $k) (i32.const 1)) (then (local.set $p (global.get $GKEPT4G))))
  (if (i32.eq (local.get $k) (i32.const 2)) (then (local.set $p (global.get $GM4G))))
  (local.set $end
    (i32.add (local.get $p)
      (i32.load offset=72 (i32.add (global.get $G4G) (i32.shl (local.get $k) (i32.const 2))))))
  (if (i32.eq (local.get $k) (i32.const 3))
    (then
      (local.set $p (i32.add (global.get $G4G) (i32.const 512)))
      (local.set $end (i32.add (local.get $p) (i32.const 720)))))
  (if (i32.eq (local.get $p) (local.get $end)) (then (return (local.get $h))))
  ;; one pass a byte
  (loop $byte
    (local.set $h
      (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
    (br_if $byte (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $end))))
  (local.get $h))
