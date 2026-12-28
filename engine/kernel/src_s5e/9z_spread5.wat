;; =====================================================================================================
;; 9z_spread5.wat -- tier S5e, the kept sheet's fork of the spread walk (S5g): each molecule laid to both sides of its
;; place, the law asked twice, and the motion that the widths hold kept in seventeen words.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A nucleus is not a point. A molecule of the window stands a little to every side of where the walk has it. At
;;   each step this fragment lays every molecule twice: shifted and turned one way by a width times a draw, and the
;;   other way by as much. The law looks at both. The mean of the two pushes moves the molecule, and the mean of the
;;   two potentials is its potential. Four baths hold the heats of travel and of the three turnings, each its own.
;;   A bath is a factor on its kind's heat, or under g_noise a step of its own that draws noise in the middle of the
;;   move (B8'', fourth edition).
;;
;; WHY IT EXISTS.
;;   Law 7's nuclei are classical bodies in every walk, and the count after the walk takes too much
;;   (briefs/SPREAD.md). A spring's place is the classical one spread by a known width, and a walk under the spread
;;   potential draws the places that the width leaves. Tests T0 to T6, gate5g.mjs.
;;   THE FORK (briefs/KEPT.md, brief 38). A sheet needs a molecule's whole energy. The spread potential holds the
;;   places' part of it, and the motion that the width holds over the classical 3kT is K = half the sum over the kinds
;;   of w dV_s/dw. This file is src_s5g/9z_spread5.wat with $g_finish and $g_read changed: at a step's first pass
;;   four sums a kind and a count are taken (B2, B3), and g_read gives them at 30 to 46 (B4). No place, no velocity
;;   and no push moves by it. Tests E0 and S1 to S8, gate5e.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   CIRISHolon/Count.lean, the bounds of the count's energy: h coth h - 1 lies between 0 and h^2 / 3, so a spring's
;;   width is at most the free one.
;;
;; SPEC.    engine/kernel/briefs/SPREAD.md, B1 to B11, and B8'' (water_runs/notes/BATHS2.md);
;;          engine/kernel/briefs/KEPT.md, B1 to B5.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/spread5g.rs, on `Mirror`: `g_pass`, `g_bath`, `g_start`,
;;          `g_mode`, `g_widths`, `g_own`, `g_baths`, `g_noise`, `g_every`, `g_spring`, `g_fill`, `g_draw`, `g_wide`,
;;          `g_width`, `g_side`, `g_read`, `g_digest`, `g_refusals`, `g_why`, with `Spread::sums` set
;;          (`Mirror::g_kept`). Bit for bit.
;;
;; MEMORY IT OWNS. One address, the global $GW5 of 00_memory.wat; the globals below are it plus an offset.
;;   0x0       512 bytes, the words: refusals i32 @0, why i32 @4, mode i32 @8 (0 the walk as it stood, 1 the spread
;;             walk, 2 the classical walk with the sides read), kind i32 @12 (1 coins, 2 three values), baths i32 @16,
;;             every i32 @20, own i32 @24, n i32 @28 (the scene's n5 at the start), seed i64 @32, the step of the last
;;             gap i64 @40 and of the last own sums i64 @48, the four widths f64 @56 (angstrom, then rad), the four
;;             heats @88 (K), their sums @120 and their count i64 @152, the looks i64 @160, the gap's sum f64 @168 and
;;             its squares' @176 (kJ/mol, the scene's), the last V_s @184 and V @192, the own widths' temperature
;;             @200, one less one over keep @208, the spring @216 (kJ/mol/angstrom^2), the masses of the oxygen
;;             @224, of a hydrogen @232 and of the molecule @240, one over the last @248, the moments about x, y, z
;;             @256 (amu angstrom^2), one over them @280, the unit of action @304 (kJ/mol ps), a hydrogen's mass over
;;             the molecule's @312, started i32 @320, the hold @328 (ps), the four baths' shifts @336 (K), and the
;;             rates of the baths' noise @368, travel's, and @376, the three turnings' (a ps)
;;   0x200     136 bytes, the kept sums, four f64 a row, a kind each: of w^2 num @512 (kJ/mol), of num @544
;;             (kJ/mol/angstrom^2, kJ/mol/rad^2), of den @576, of w^2 @608 (angstrom^2, rad^2), and the count of their
;;             passes i64 @640
;;   0x400     work of one molecule: its frame (x, y, z, the centre, the three arms from it, the two arms from the
;;             oxygen), two sets of shifts, the widths it is laid by, two sets of pushes sent back, and vectors
;;   0x10000   103,680 bytes: the places kept while the sides stand in $R5
;;   0x30000   the plus side's pushes;  0x50000 the minus side's;  0x70000 the sides for the push ($g_side)
;;   0x90000   69,120 bytes: the draws, six f64 a molecule
;;   0xB0000   92,160 bytes: a molecule's own sums, four of c (P- - P+) / 2w and four of c^2
;;   0xD0000   34,560 bytes: the homes of the spring, a centre a molecule
;;   0xE0000   69,120 bytes: the baths' draws, six f64 a molecule: travel's along x, y, z, then the three turnings'
;;   Read but owned by others: S5's header, $V5, $MTYPE5, row 0 of $MOLTYPE5, llaw of $LW5, the records of $LBANK5,
;;   khold of $KB5, split and the weights of $OW5. Written but owned by others: $R5 while a side stands, and back;
;;   $F5 and epot5 at a pass; $V5 and ekin5 at the baths.
;;
;; CALLS.     $m_pass0, $m_copy, $m_zero, $m_ekin (99_water5.wat), $l_exp (9k_law5.wat), $u_no_water
;;            (9v_count5.wat); globals $m_KB, $m_ACCEL, $u_ME.
;; CALLED BY. 99_water5.wat: every pass is $m_forces, and $m_step calls $g_bath.
;; EXPORTS.   g_start, g_mode, g_widths, g_own, g_baths, g_noise, g_every, g_spring, g_fill, g_draw, g_wide,
;;            g_width, g_side, g_read, g_digest, g_base, g_refusals, g_why.
;; CERTIFIED. pins5e.json, gate5e.mjs, plants5e.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate compares bits. Every line has the referee's grouping: one operation of its text is one nesting level.
;;   A sum runs over the sites O, H1, H2 and over the molecules ascending, each from 0.0. With widths of zero a side
;;   is the place by bits, and the pass is $m_pass0's by bits. A draw is a function of its key alone. With both
;;   rates of the noise at 0.0 the baths are the second edition's by bits, and no draw of a side moves at any rate.
;;   The kept sums take theirs once a step, molecule by molecule ascending, kind 0 to 3, the four rows in their
;;   order, before the own sums forget; the count gains 1 after the last molecule.
;;
;; CONSTANTS.
;;   0xBF58476D1CE4E5B9, 0x94D049BB133111EB; 30, 27, 31   the mixer's two factors and three shifts (SPREAD.md B2).
;;   0x9E3779B97F4A7C15, 0xD1B54A32D192ED03   the step's and the motion's odd factors of a key.
;;   0x1.bb67ae8584caap+0 = 1.7320508075688772   the root of three, the nearest double.
;;   9 terms down to 1; 2k (2k + 1) and (2k + 1) (2k + 2)   the turn's two series (B4). 0.5 of the second.
;;   12.0, 2.0, 15.0, 21.0, 0.03125   the width's numbers (B7).  1.0, 0.0   a heat's floor, K, and a factor's.
;;   1.0 and 1/9 = 0x1.c71c71c71c71cp-4   the bounds of a travel's square, angstrom^2, and of the turnings' sum.
;;   0.01 and 1000.0   the bounds of a hold, ps.  0.0 and 1000.0   the bounds of a rate of the noise, a ps.
;;   0x100000000   the baths' plane of keys: bit 32 of a key's number, which no side's key has (B8').
;;   7 = 6 + 1   a bath's motions are 6 to 11, and a key's number is 6 m + motion + 1.
;; =====================================================================================================

(global $g_FR   i32 (i32.const 0x13C20400))
(global $g_SHP  i32 (i32.const 0x13C20500))
(global $g_SHM  i32 (i32.const 0x13C20580))
(global $g_WV   i32 (i32.const 0x13C20600))
(global $g_BP   i32 (i32.const 0x13C20640))
(global $g_BM   i32 (i32.const 0x13C206C0))
(global $g_V    i32 (i32.const 0x13C20740))
(global $g_DN   i32 (i32.const 0x13C20758))
(global $g_AL   i32 (i32.const 0x13C20770))
(global $g_T1   i32 (i32.const 0x13C20788))
(global $g_T2   i32 (i32.const 0x13C207A0))
(global $g_T3   i32 (i32.const 0x13C207B8))
(global $g_VC   i32 (i32.const 0x13C207D0))
(global $g_OM   i32 (i32.const 0x13C207E8))
(global $g_LAM  i32 (i32.const 0x13C20820))
(global $g_SUM  i32 (i32.const 0x13C20840))
(global $g_NUM  i32 (i32.const 0x13C20890))
(global $g_DEN  i32 (i32.const 0x13C208B0))
(global $g_KEEP i32 (i32.const 0x13C20900))
(global $g_AMP  i32 (i32.const 0x13C20920))
(global $g_BEF  i32 (i32.const 0x13C20940))
(global $g_AFT  i32 (i32.const 0x13C20960))
(global $g_DV   i32 (i32.const 0x13C20980))
(global $g_DOM  i32 (i32.const 0x13C20998))
(global $g_TO   i32 (i32.const 0x13C209B0))
(global $g_KEPT  i32 (i32.const 0x13C30000))
(global $g_PLUS  i32 (i32.const 0x13C50000))
(global $g_MINUS i32 (i32.const 0x13C70000))
(global $g_SIDE  i32 (i32.const 0x13C90000))
(global $g_DRAW  i32 (i32.const 0x13CB0000))
(global $g_OWN   i32 (i32.const 0x13CD0000))
(global $g_HOME  i32 (i32.const 0x13CF0000))
(global $g_NOISE i32 (i32.const 0x13D00000))

;; ---------------------------------------------------------------------------------------------
;; small helpers: vectors of three f64 at an address

;; $g_refuse(code) -> i32: count a refused call and keep its code (SPREAD.md choice 9; referee `Mirror::grefuse`).
;; Result: -1. Reads and writes refusals; writes why.
(func $g_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $GW5) (i32.add (i32.load offset=0 (global.get $GW5)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $GW5) (local.get $code))  ;; why
  (i32.const -1))

;; $g_cross(o, a, b): o = a x b; o may be a or b.
(func $g_cross (param $o i32) (param $a i32) (param $b i32)
  (local $x f64) (local $y f64)
  (local.set $x
    (f64.sub (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=16 (local.get $b)))
      (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=8 (local.get $b)))))
  (local.set $y
    (f64.sub (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=0 (local.get $b)))
      (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=16 (local.get $b)))))
  (f64.store offset=16 (local.get $o)
    (f64.sub (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=8 (local.get $b)))
      (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=0 (local.get $b)))))
  (f64.store offset=0 (local.get $o) (local.get $x))
  (f64.store offset=8 (local.get $o) (local.get $y)))

;; $g_dot(a, b) -> f64: (a0 b0 + a1 b1) + a2 b2.
(func $g_dot (param $a i32) (param $b i32) (result f64)
  (f64.add
    (f64.add (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b)))
      (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
    (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b)))))

;; $g_add(o, a, b): o = a + b. $g_sub(o, a, b): o = a - b.
(func $g_add (param $o i32) (param $a i32) (param $b i32)
  (f64.store offset=0 (local.get $o) (f64.add (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b))))
  (f64.store offset=8 (local.get $o) (f64.add (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (f64.store offset=16 (local.get $o)
    (f64.add (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b)))))
(func $g_sub (param $o i32) (param $a i32) (param $b i32)
  (f64.store offset=0 (local.get $o) (f64.sub (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b))))
  (f64.store offset=8 (local.get $o) (f64.sub (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (f64.store offset=16 (local.get $o)
    (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b)))))

;; $g_unit(o, a): o = a times one over its length.
(func $g_unit (param $o i32) (param $a i32)
  (local $s f64)
  (local.set $s (f64.div (f64.const 1.0) (f64.sqrt (call $g_dot (local.get $a) (local.get $a)))))
  (f64.store offset=0 (local.get $o) (f64.mul (f64.load offset=0 (local.get $a)) (local.get $s)))
  (f64.store offset=8 (local.get $o) (f64.mul (f64.load offset=8 (local.get $a)) (local.get $s)))
  (f64.store offset=16 (local.get $o) (f64.mul (f64.load offset=16 (local.get $a)) (local.get $s))))

;; $g_along(o, a, b, c): o = (a x + b y) + c z on the frame's axes (referee `along`). Reads the frame.
(func $g_along (param $o i32) (param $a f64) (param $b f64) (param $c f64)
  (local $i i32) (local $f i32)
  (local.set $f (global.get $g_FR))
  (loop $l
    (f64.store (i32.add (local.get $o) (local.get $i))
      (f64.add
        (f64.add (f64.mul (local.get $a) (f64.load offset=0 (i32.add (local.get $f) (local.get $i))))
          (f64.mul (local.get $b) (f64.load offset=24 (i32.add (local.get $f) (local.get $i)))))
        (f64.mul (local.get $c) (f64.load offset=48 (i32.add (local.get $f) (local.get $i))))))
    (br_if $l (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24)))))

;; ---------------------------------------------------------------------------------------------
;; SPREAD.md B1: where the spread stands

;; $g_started() -> i32: a start stands for the scene as it is (referee `Mirror::g_started`). Reads started, n, n5.
(func $g_started (result i32)
  (i32.and
    (i32.ne (i32.load offset=320 (global.get $GW5)) (i32.const 0))  ;; started
    (i32.eq (i32.load offset=28 (global.get $GW5)) (i32.load offset=640 (global.get $HEAD0)))))  ;; n, n5

;; $g_stands() -> i32: a start for this scene and a mode (referee `Mirror::g_stands`).
(func $g_stands (result i32)
  (i32.and (i32.ne (i32.load offset=8 (global.get $GW5)) (i32.const 0)) (call $g_started)))  ;; mode

;; $m_forces() -> f64: THE PASS, the spread's where it stands and the law's own elsewhere (B1; referee
;; `Mirror::forces`). Every caller of the pass comes here: the step, the beat's and the bench's.
(func $m_forces (result f64)
  (if (result f64) (call $g_stands)
    (then (call $g_pass))
    (else (call $m_pass0))))

;; ---------------------------------------------------------------------------------------------
;; SPREAD.md B2: the draw

;; $g_mix(z) -> i64: the mixer (referee `mix`).
(func $g_mix (param $z i64) (result i64)
  (local.set $z (i64.xor (local.get $z) (i64.shr_u (local.get $z) (i64.const 30))))
  (local.set $z (i64.mul (local.get $z) (i64.const 0xBF58476D1CE4E5B9)))
  (local.set $z (i64.xor (local.get $z) (i64.shr_u (local.get $z) (i64.const 27))))
  (local.set $z (i64.mul (local.get $z) (i64.const 0x94D049BB133111EB)))
  (i64.xor (local.get $z) (i64.shr_u (local.get $z) (i64.const 31))))

;; $g_step_word(step) -> i64: the step's part of a key's word (referee `step_word`). Reads seed.
(func $g_step_word (param $step i64) (result i64)
  (call $g_mix
    (i64.add (i64.load offset=32 (global.get $GW5))  ;; seed
      (i64.mul (i64.const 0x9E3779B97F4A7C15) (i64.add (local.get $step) (i64.const 1))))))

;; $g_value(of, m, q) -> f64: THE DRAW of molecule m's motion q at a step whose word is `of` (referee `word` and
;; `draw`): a coin by the word's highest bit, or one of three values by the word modulo 6. Reads kind.
;; Must not break: the key is 6 m + q + 1 times its factor, so no two motions of a step share a word.
(func $g_value (param $of i64) (param $m i32) (param $q i32) (result f64)
  (local $w i64) (local $r i64)
  (local.set $w
    (call $g_mix
      (i64.xor (local.get $of)
        (i64.mul (i64.const 0xD1B54A32D192ED03)
          (i64.extend_i32_u
            (i32.add (i32.add (i32.mul (local.get $m) (i32.const 6)) (local.get $q)) (i32.const 1)))))))
  (if (i32.eq (i32.load offset=12 (global.get $GW5)) (i32.const 1))  ;; kind
    (then
      (return
        (select (f64.const 1.0) (f64.const -1.0) (i64.eqz (i64.shr_u (local.get $w) (i64.const 63)))))))
  (local.set $r (i64.rem_u (local.get $w) (i64.const 6)))
  (if (i64.eqz (local.get $r)) (then (return (f64.const -0x1.bb67ae8584caap+0))))
  (if (i64.eq (local.get $r) (i64.const 1)) (then (return (f64.const 0x1.bb67ae8584caap+0))))
  (f64.const 0.0))

;; $g_draws(step, n): the draws of a step for the first n molecules, six a molecule (referee `Mirror::g_draws`).
;; Writes the draws' region.
(func $g_draws (param $step i64) (param $n i32)
  (local $of i64) (local $m i32) (local $q i32) (local $p i32)
  (local.set $of (call $g_step_word (local.get $step)))
  (local.set $p (global.get $g_DRAW))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $q (i32.const 0))
      (loop $six
        (f64.store (local.get $p) (call $g_value (local.get $of) (local.get $m) (local.get $q)))
        (local.set $p (i32.add (local.get $p) (i32.const 8)))
        (br_if $six (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (i32.const 6))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l))))

;; ---------------------------------------------------------------------------------------------
;; SPREAD.md B4 and B7: the turn and the width

;; $g_turn(x) -> f64 f64: sin t / t and (1 - cos t) / t^2 at x = t^2, ten terms each (B4; referee `turn`).
;; Must not break: k falls from 9 to 1, and both series take their step in one round.
(func $g_turn (param $x f64) (result f64 f64)
  (local $k i32) (local $k2 i32) (local $s f64) (local $c f64)
  (local.set $s (f64.const 1.0))
  (local.set $c (f64.const 1.0))
  (local.set $k (i32.const 9))
  (loop $l
    (local.set $k2 (i32.shl (local.get $k) (i32.const 1)))
    (local.set $s
      (f64.sub (f64.const 1.0)
        (f64.div (f64.mul (local.get $x) (local.get $s))
          (f64.convert_i32_s (i32.mul (local.get $k2) (i32.add (local.get $k2) (i32.const 1)))))))
    (local.set $c
      (f64.sub (f64.const 1.0)
        (f64.div (f64.mul (local.get $x) (local.get $c))
          (f64.convert_i32_s
            (i32.mul (i32.add (local.get $k2) (i32.const 1)) (i32.add (local.get $k2) (i32.const 2)))))))
    (br_if $l (i32.gt_s (local.tee $k (i32.sub (local.get $k) (i32.const 1))) (i32.const 0))))
  (local.get $s)
  (f64.mul (f64.const 0.5) (local.get $c)))

;; $g_wide_of(k, m, t) -> f64: THE SQUARE OF A SPRING'S WIDTH (B7; referee `wide`), angstrom^2 or rad^2.
;;   k: the spring, kJ/mol/angstrom^2 or kJ/mol/rad^2. m: a mass, amu, or a moment, amu angstrom^2. t: kelvin.
;; Reads the unit of action. Must not break: a spring that is not over 0.0 has the free width.
(func $g_wide_of (param $k f64) (param $m f64) (param $t f64) (result f64)
  (local $hb f64) (local $kt f64) (local $free f64) (local $om f64) (local $f f64) (local $f2 f64) (local $e f64)
  (local.set $hb (f64.load offset=304 (global.get $GW5)))  ;; the unit of action
  (local.set $kt (f64.mul (global.get $m_KB) (local.get $t)))
  (local.set $free
    (f64.div (f64.mul (f64.mul (local.get $hb) (local.get $hb)) (global.get $m_ACCEL))
      (f64.mul (f64.mul (f64.const 12.0) (local.get $m)) (local.get $kt))))
  (if (i32.eqz (f64.gt (local.get $k) (f64.const 0.0))) (then (return (local.get $free))))
  (local.set $om (f64.sqrt (f64.div (f64.mul (local.get $k) (global.get $m_ACCEL)) (local.get $m))))
  (local.set $f (f64.div (f64.mul (local.get $hb) (local.get $om)) (f64.mul (f64.const 2.0) (local.get $kt))))
  (if (f64.lt (local.get $f) (f64.const 0.03125))
    (then
      (local.set $f2 (f64.mul (local.get $f) (local.get $f)))
      (return
        (f64.mul (local.get $free)
          (f64.sub (f64.const 1.0)
            (f64.mul (f64.div (local.get $f2) (f64.const 15.0))
              (f64.sub (f64.const 1.0)
                (f64.div (f64.mul (f64.const 2.0) (local.get $f2)) (f64.const 21.0)))))))))
  (local.set $e (call $l_exp (f64.neg (f64.mul (f64.const 2.0) (local.get $f)))))
  (f64.mul (f64.div (local.get $kt) (local.get $k))
    (f64.sub
      (f64.div (f64.mul (local.get $f) (f64.add (f64.const 1.0) (local.get $e)))
        (f64.sub (f64.const 1.0) (local.get $e)))
      (f64.const 1.0))))

;; $g_mass_of(q) -> f64: the mass of kind q: the molecule's, then its moments about x, y, z.
(func $g_mass_of (param $q i32) (result f64)
  (if (result f64) (i32.eqz (local.get $q))
    (then (f64.load offset=240 (global.get $GW5)))
    ;; a moment stands at 256 + 8 (q - 1)
    (else (f64.load offset=248 (i32.add (global.get $GW5) (i32.shl (local.get $q) (i32.const 3)))))))

;; $g_laid(m): THE FOUR WIDTHS that molecule m is laid by, into $g_WV (B7; referee `Mirror::g_laid`): the widths
;; given, or under own the widths of the molecule's own springs, each the ratio of its two sums, 0.0 where it has no
;; reading. Reads own, the widths, the own sums, the temperature.
(func $g_laid (param $m i32)
  (local $q i32) (local $o i32) (local $num f64) (local $den f64) (local $k f64)
  (if (i32.eqz (i32.load offset=24 (global.get $GW5)))  ;; own
    (then
      (call $m_copy (global.get $g_WV) (i32.add (global.get $GW5) (i32.const 56)) (i32.const 32))
      (return)))
  (local.set $o (i32.add (global.get $g_OWN) (i32.shl (local.get $m) (i32.const 6))))
  (loop $l
    (local.set $num (f64.load offset=0 (i32.add (local.get $o) (i32.shl (local.get $q) (i32.const 3)))))
    (local.set $den (f64.load offset=32 (i32.add (local.get $o) (i32.shl (local.get $q) (i32.const 3)))))
    (local.set $k (f64.const 0.0))
    (if (f64.gt (local.get $den) (f64.const 0.0))
      (then (local.set $k (f64.div (local.get $num) (local.get $den)))))
    (f64.store (i32.add (global.get $g_WV) (i32.shl (local.get $q) (i32.const 3)))
      (f64.sqrt
        (call $g_wide_of (local.get $k) (call $g_mass_of (local.get $q))
          (f64.load offset=200 (global.get $GW5)))))  ;; the own widths' temperature
    (br_if $l (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (i32.const 4)))))

;; ---------------------------------------------------------------------------------------------
;; SPREAD.md B3 and B4: the frame and the lay

;; $g_frame(r): A MOLECULE'S OWN FRAME from its three sites at r, into $g_FR (B3; referee `frame`): x across the
;; arms @0, y @24, z along their bisector @48, the centre @72, the arms of O, H1, H2 from it @96 @120 @144, and the
;; arms a and b from the oxygen @168 @192. Reads a hydrogen's mass over the molecule's.
(func $g_frame (param $r i32)
  (local $f i32) (local $i i32) (local $up f64) (local $sh f64)
  (local.set $f (global.get $g_FR))
  (local.set $sh (f64.load offset=312 (global.get $GW5)))  ;; a hydrogen's mass over the molecule's
  (call $g_sub (i32.add (local.get $f) (i32.const 168)) (i32.add (local.get $r) (i32.const 24)) (local.get $r))
  (call $g_sub (i32.add (local.get $f) (i32.const 192)) (i32.add (local.get $r) (i32.const 48)) (local.get $r))
  ;; p = a + b in the place of the first arm, a - b in the place of x
  (call $g_add (i32.add (local.get $f) (i32.const 96)) (i32.add (local.get $f) (i32.const 168))
    (i32.add (local.get $f) (i32.const 192)))
  (call $g_sub (local.get $f) (i32.add (local.get $f) (i32.const 168)) (i32.add (local.get $f) (i32.const 192)))
  (call $g_unit (local.get $f) (local.get $f))
  (call $g_unit (i32.add (local.get $f) (i32.const 48)) (i32.add (local.get $f) (i32.const 96)))
  (call $g_cross (i32.add (local.get $f) (i32.const 24)) (i32.add (local.get $f) (i32.const 48)) (local.get $f))
  ;; up = share p; the oxygen's arm is minus up, the centre the oxygen plus up, a hydrogen's arm its a plus the
  ;; oxygen's
  (loop $l
    (local.set $up
      (f64.mul (local.get $sh) (f64.load offset=96 (i32.add (local.get $f) (local.get $i)))))
    (f64.store offset=96 (i32.add (local.get $f) (local.get $i)) (f64.neg (local.get $up)))
    (f64.store offset=72 (i32.add (local.get $f) (local.get $i))
      (f64.add (f64.load (i32.add (local.get $r) (local.get $i))) (local.get $up)))
    (br_if $l (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
  (call $g_add (i32.add (local.get $f) (i32.const 120)) (i32.add (local.get $f) (i32.const 168))
    (i32.add (local.get $f) (i32.const 96)))
  (call $g_add (i32.add (local.get $f) (i32.const 144)) (i32.add (local.get $f) (i32.const 192))
    (i32.add (local.get $f) (i32.const 96))))

;; $g_shifts(out, c, sg): THE SHIFTS of the framed molecule at side sg (B4; referee `shifts`): its travel t @0 of
;; out, and its three sites' shifts @24 @48 @72.
;;   c: the address of its six draws. sg: 1.0, -1.0, or 0.0 for the middle. Reads the frame and $g_WV.
;; Must not break: no root and no division by the turn; a turn of 0.0 gives shifts of 0.0.
(func $g_shifts (param $out i32) (param $c i32) (param $sg f64)
  (local $s0 f64) (local $x f64) (local $s f64) (local $cc f64) (local $on f64) (local $a i32) (local $i i32)
  (local $arm i32) (local $o i32)
  (local.set $s0 (f64.mul (local.get $sg) (f64.load offset=0 (global.get $g_WV))))
  (f64.store offset=0 (local.get $out) (f64.mul (local.get $s0) (f64.load offset=0 (local.get $c))))
  (f64.store offset=8 (local.get $out) (f64.mul (local.get $s0) (f64.load offset=8 (local.get $c))))
  (f64.store offset=16 (local.get $out) (f64.mul (local.get $s0) (f64.load offset=16 (local.get $c))))
  (call $g_along (global.get $g_V)
    (f64.mul (f64.mul (local.get $sg) (f64.load offset=8 (global.get $g_WV))) (f64.load offset=24 (local.get $c)))
    (f64.mul (f64.mul (local.get $sg) (f64.load offset=16 (global.get $g_WV))) (f64.load offset=32 (local.get $c)))
    (f64.mul (f64.mul (local.get $sg) (f64.load offset=24 (global.get $g_WV))) (f64.load offset=40 (local.get $c))))
  (local.set $x (call $g_dot (global.get $g_V) (global.get $g_V)))
  (call $g_turn (local.get $x))
  (local.set $cc)
  (local.set $s)
  (loop $sites
    (local.set $arm (i32.add (i32.add (global.get $g_FR) (i32.const 96)) (i32.mul (local.get $a) (i32.const 24))))
    (local.set $o (i32.add (i32.add (local.get $out) (i32.const 24)) (i32.mul (local.get $a) (i32.const 24))))
    (call $g_cross (global.get $g_T1) (global.get $g_V) (local.get $arm))
    (local.set $on (call $g_dot (global.get $g_V) (local.get $arm)))
    (local.set $i (i32.const 0))
    (loop $l
      (f64.store (i32.add (local.get $o) (local.get $i))
        (f64.add
          (f64.mul (local.get $s) (f64.load (i32.add (global.get $g_T1) (local.get $i))))
          (f64.mul (local.get $cc)
            (f64.sub
              (f64.mul (f64.load (i32.add (global.get $g_V) (local.get $i))) (local.get $on))
              (f64.mul (local.get $x) (f64.load (i32.add (local.get $arm) (local.get $i))))))))
      (br_if $l (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
    (br_if $sites (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (i32.const 3)))))

;; $g_lay(sg): THE SIDE sg of every molecule from the kept places, into $R5 (B4; referee `Mirror::g_lay`): a site
;; stands at (r + t) + its shift. Reads n5, the kept places, the draws. Writes $R5.
(func $g_lay (param $sg f64)
  (local $n i32) (local $m i32) (local $k i32) (local $from i32) (local $to i32)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $from (i32.add (global.get $g_KEPT) (i32.mul (local.get $m) (i32.const 72))))
      (local.set $to (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72))))
      (call $g_frame (local.get $from))
      (call $g_laid (local.get $m))
      (call $g_shifts (global.get $g_SHP) (i32.add (global.get $g_DRAW) (i32.mul (local.get $m) (i32.const 48)))
        (local.get $sg))
      ;; one pass: word k of the molecule's nine, its axis k mod 3
      (local.set $k (i32.const 0))
      (loop $nine
        (f64.store (i32.add (local.get $to) (i32.shl (local.get $k) (i32.const 3)))
          (f64.add
            (f64.add (f64.load (i32.add (local.get $from) (i32.shl (local.get $k) (i32.const 3))))
              (f64.load
                (i32.add (global.get $g_SHP) (i32.shl (i32.rem_u (local.get $k) (i32.const 3)) (i32.const 3)))))
            (f64.load offset=24 (i32.add (global.get $g_SHP) (i32.shl (local.get $k) (i32.const 3))))))
        (br_if $nine (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 9))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l))))

;; ---------------------------------------------------------------------------------------------
;; SPREAD.md B10: the spring

;; $g_centre(m, o): molecule m's centre as its sites stand in $R5, into o (referee `Mirror::g_centre`).
(func $g_centre (param $m i32) (param $o i32)
  (local $r i32) (local $i i32)
  (local.set $r (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72))))
  (loop $l
    (f64.store (i32.add (local.get $o) (local.get $i))
      (f64.mul
        (f64.add
          (f64.add
            (f64.mul (f64.load offset=224 (global.get $GW5))
              (f64.load offset=0 (i32.add (local.get $r) (local.get $i))))
            (f64.mul (f64.load offset=232 (global.get $GW5))
              (f64.load offset=24 (i32.add (local.get $r) (local.get $i)))))
          (f64.mul (f64.load offset=232 (global.get $GW5))
            (f64.load offset=48 (i32.add (local.get $r) (local.get $i)))))
        (f64.load offset=248 (global.get $GW5))))
    (br_if $l (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24)))))

;; $g_bind(whole): THE SPRING'S PART OF A PASS (B10; referee `Mirror::g_bind`): every centre pulled to its home, the
;; pull shared over the sites by their masses; the energy joins epot5 where the look is whole.
;; Reads the spring, the homes, $R5. Writes $F5, epot5.
(func $g_bind (param $whole i32)
  (local $k f64) (local $e f64) (local $n i32) (local $m i32) (local $a i32) (local $i i32) (local $pf i32)
  (local $mass f64) (local $im f64)
  (local.set $k (f64.load offset=216 (global.get $GW5)))  ;; the spring
  (if (f64.eq (local.get $k) (f64.const 0.0)) (then (return)))
  (local.set $im (f64.load offset=248 (global.get $GW5)))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (call $g_centre (local.get $m) (global.get $g_T1))
      (call $g_sub (global.get $g_T2) (global.get $g_T1)
        (i32.add (global.get $g_HOME) (i32.mul (local.get $m) (i32.const 24))))
      (local.set $e
        (f64.add (local.get $e)
          (f64.mul (f64.mul (f64.const 0.5) (local.get $k)) (call $g_dot (global.get $g_T2) (global.get $g_T2)))))
      (local.set $a (i32.const 0))
      (loop $sites
        (local.set $mass
          (f64.load offset=224
            (i32.add (global.get $GW5) (i32.shl (i32.ne (local.get $a) (i32.const 0)) (i32.const 3)))))
        (local.set $pf
          (i32.add (i32.add (global.get $F5) (i32.mul (local.get $m) (i32.const 72)))
            (i32.mul (local.get $a) (i32.const 24))))
        (local.set $i (i32.const 0))
        (loop $axes
          (f64.store (i32.add (local.get $pf) (local.get $i))
            (f64.sub (f64.load (i32.add (local.get $pf) (local.get $i)))
              (f64.mul
                (f64.mul (f64.mul (local.get $k) (f64.load (i32.add (global.get $g_T2) (local.get $i))))
                  (local.get $mass))
                (local.get $im))))
          (br_if $axes (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
        (br_if $sites (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (i32.const 3))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  (if (local.get $whole)
    (then
      (f64.store offset=752 (global.get $HEAD0)
        (f64.add (f64.load offset=752 (global.get $HEAD0)) (local.get $e))))))  ;; epot5

;; ---------------------------------------------------------------------------------------------
;; SPREAD.md B5 to B7: the way back, and the pass

;; $g_whole() -> i32: the pass is a whole look: no weights, or none of them 0.0 (referee `Mirror::g_whole`).
(func $g_whole (result i32)
  (if (i32.eqz (i32.load offset=28 (global.get $OW5))) (then (return (i32.const 1))))  ;; split
  (i32.and
    (i32.and (f64.ne (f64.load offset=40 (global.get $OW5)) (f64.const 0.0))  ;; wn
      (f64.ne (f64.load offset=48 (global.get $OW5)) (f64.const 0.0)))  ;; wf
    (f64.ne (f64.load offset=56 (global.get $OW5)) (f64.const 0.0))))  ;; w3

;; $g_back(d, f, out): A SIDE'S PUSHES SENT BACK to the framed molecule's own sites (B5; referee `Mirror::g_back`).
;;   d: the side's shifts (its sites' @24). f: the side's pushes on the three sites. out: the three sites' pushes @0,
;;   their sum @72 and their moment about the centre @96.
;; Must not break: the moment's part m (alpha x arm) sums to no push, and alpha is 0.0 where the shifts are.
(func $g_back (param $d i32) (param $f i32) (param $out i32)
  (local $a i32) (local $i i32) (local $fr i32) (local $mass f64) (local $arm i32) (local $o i32)
  (local.set $fr (global.get $g_FR))
  (call $m_zero (global.get $g_DN) (i32.const 24))
  (loop $l
    (call $g_cross (global.get $g_T1)
      (i32.add (i32.add (local.get $d) (i32.const 24)) (i32.mul (local.get $a) (i32.const 24)))
      (i32.add (local.get $f) (i32.mul (local.get $a) (i32.const 24))))
    (call $g_add (global.get $g_DN) (global.get $g_DN) (global.get $g_T1))
    (br_if $l (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (i32.const 3))))
  (call $g_along (global.get $g_AL)
    (f64.mul (call $g_dot (local.get $fr) (global.get $g_DN)) (f64.load offset=280 (global.get $GW5)))
    (f64.mul (call $g_dot (i32.add (local.get $fr) (i32.const 24)) (global.get $g_DN))
      (f64.load offset=288 (global.get $GW5)))
    (f64.mul (call $g_dot (i32.add (local.get $fr) (i32.const 48)) (global.get $g_DN))
      (f64.load offset=296 (global.get $GW5))))
  (call $m_zero (i32.add (local.get $out) (i32.const 72)) (i32.const 48))
  (local.set $a (i32.const 0))
  (loop $sites
    (local.set $arm (i32.add (i32.add (local.get $fr) (i32.const 96)) (i32.mul (local.get $a) (i32.const 24))))
    (local.set $o (i32.add (local.get $out) (i32.mul (local.get $a) (i32.const 24))))
    (local.set $mass
      (f64.load offset=224 (i32.add (global.get $GW5) (i32.shl (i32.ne (local.get $a) (i32.const 0)) (i32.const 3)))))
    (call $g_cross (global.get $g_T1) (global.get $g_AL) (local.get $arm))
    (local.set $i (i32.const 0))
    (loop $axes
      (f64.store (i32.add (local.get $o) (local.get $i))
        (f64.add
          (f64.load (i32.add (i32.add (local.get $f) (i32.mul (local.get $a) (i32.const 24))) (local.get $i)))
          (f64.mul (local.get $mass) (f64.load (i32.add (global.get $g_T1) (local.get $i))))))
      (br_if $axes (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
    (call $g_add (i32.add (local.get $out) (i32.const 72)) (i32.add (local.get $out) (i32.const 72)) (local.get $o))
    (call $g_cross (global.get $g_T1) (local.get $arm) (local.get $o))
    (call $g_add (i32.add (local.get $out) (i32.const 96)) (i32.add (local.get $out) (i32.const 96))
      (global.get $g_T1))
    (br_if $sites (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (i32.const 3)))))

;; $g_finish(read): THE END OF A SPREAD PASS (B5, B7; KEPT.md B3; referee `Mirror::g_finish`): $F5 is half the sum of
;; the two sides sent back. At a step's first pass a molecule's readings of its springs are formed, num and den a
;; kind; the kept sums take w^2 num, num, den and w^2; and under own the molecule's eight sums are multiplied by one
;; less one over keep and take the readings. After the last molecule the kept count gains 1.
;;   read: 1 at a step's first pass. Reads the kept places, the draws, the two sides' pushes. Writes $F5, the kept
;;   sums and their count, the own sums.
;; Must not break: a width of 0.0 leaves num and den at 0.0, so widths of zero add 0.0 to every kept sum.
(func $g_finish (param $read i32)
  (local $n i32) (local $m i32) (local $k i32) (local $c i32) (local $pf i32) (local $own i32) (local $o i32)
  (local $s i32) (local $forget f64) (local $w f64) (local $cq f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $own (i32.and (i32.ne (i32.load offset=24 (global.get $GW5)) (i32.const 0)) (local.get $read)))
  (local.set $forget (f64.load offset=208 (global.get $GW5)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (call $g_frame (i32.add (global.get $g_KEPT) (i32.mul (local.get $m) (i32.const 72))))
      (call $g_laid (local.get $m))
      (local.set $c (i32.add (global.get $g_DRAW) (i32.mul (local.get $m) (i32.const 48))))
      (call $g_shifts (global.get $g_SHP) (local.get $c) (f64.const 1.0))
      (call $g_shifts (global.get $g_SHM) (local.get $c) (f64.const -1.0))
      (call $g_back (global.get $g_SHP) (i32.add (global.get $g_PLUS) (i32.mul (local.get $m) (i32.const 72)))
        (global.get $g_BP))
      (call $g_back (global.get $g_SHM) (i32.add (global.get $g_MINUS) (i32.mul (local.get $m) (i32.const 72)))
        (global.get $g_BM))
      (local.set $pf (i32.add (global.get $F5) (i32.mul (local.get $m) (i32.const 72))))
      (local.set $k (i32.const 0))
      (loop $nine
        (f64.store (i32.add (local.get $pf) (i32.shl (local.get $k) (i32.const 3)))
          (f64.mul (f64.const 0.5)
            (f64.add (f64.load (i32.add (global.get $g_BP) (i32.shl (local.get $k) (i32.const 3))))
              (f64.load (i32.add (global.get $g_BM) (i32.shl (local.get $k) (i32.const 3)))))))
        (br_if $nine (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 9))))
      (if (local.get $read)
        (then
          ;; the minus side's whole push less the plus side's in T2, and the moments' in T3
          (call $g_sub (global.get $g_T2) (i32.add (global.get $g_BM) (i32.const 72))
            (i32.add (global.get $g_BP) (i32.const 72)))
          (call $g_sub (global.get $g_T3) (i32.add (global.get $g_BM) (i32.const 96))
            (i32.add (global.get $g_BP) (i32.const 96)))
          (call $m_zero (global.get $g_NUM) (i32.const 64))
          (local.set $w (f64.load offset=0 (global.get $g_WV)))
          (if (f64.gt (local.get $w) (f64.const 0.0))
            (then
              (f64.store offset=0 (global.get $g_NUM)
                (f64.div (call $g_dot (local.get $c) (global.get $g_T2)) (f64.mul (f64.const 2.0) (local.get $w))))
              (f64.store offset=0 (global.get $g_DEN) (call $g_dot (local.get $c) (local.get $c)))))
          (local.set $k (i32.const 0))
          (loop $turns
            (local.set $w (f64.load offset=8 (i32.add (global.get $g_WV) (i32.shl (local.get $k) (i32.const 3)))))
            (local.set $cq (f64.load offset=24 (i32.add (local.get $c) (i32.shl (local.get $k) (i32.const 3)))))
            (if (f64.gt (local.get $w) (f64.const 0.0))
              (then
                (f64.store offset=8 (i32.add (global.get $g_NUM) (i32.shl (local.get $k) (i32.const 3)))
                  (f64.div
                    (f64.mul (local.get $cq)
                      (call $g_dot (global.get $g_T3)
                        (i32.add (global.get $g_FR) (i32.mul (local.get $k) (i32.const 24)))))
                    (f64.mul (f64.const 2.0) (local.get $w))))
                (f64.store offset=8 (i32.add (global.get $g_DEN) (i32.shl (local.get $k) (i32.const 3)))
                  (f64.mul (local.get $cq) (local.get $cq)))))
            (br_if $turns (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 3))))
          ;; KEPT.md B3: kind k's four kept sums, in the rows' order; cq is the square of the width it is laid by
          (local.set $k (i32.const 0))
          (loop $four
            (local.set $s (i32.add (global.get $GW5) (i32.shl (local.get $k) (i32.const 3))))
            (local.set $w (f64.load (i32.add (global.get $g_WV) (i32.shl (local.get $k) (i32.const 3)))))
            (local.set $cq (f64.mul (local.get $w) (local.get $w)))
            (f64.store offset=512 (local.get $s)  ;; of w^2 num
              (f64.add (f64.load offset=512 (local.get $s))
                (f64.mul (local.get $cq)
                  (f64.load (i32.add (global.get $g_NUM) (i32.shl (local.get $k) (i32.const 3)))))))
            (f64.store offset=544 (local.get $s)  ;; of num
              (f64.add (f64.load offset=544 (local.get $s))
                (f64.load (i32.add (global.get $g_NUM) (i32.shl (local.get $k) (i32.const 3))))))
            (f64.store offset=576 (local.get $s)  ;; of den
              (f64.add (f64.load offset=576 (local.get $s))
                (f64.load (i32.add (global.get $g_DEN) (i32.shl (local.get $k) (i32.const 3))))))
            (f64.store offset=608 (local.get $s)  ;; of w^2
              (f64.add (f64.load offset=608 (local.get $s)) (local.get $cq)))
            (br_if $four (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4))))
          (if (local.get $own)
            (then
              ;; one pass: sum k of the molecule's eight, the readings' four then the squares' four
              (local.set $o (i32.add (global.get $g_OWN) (i32.shl (local.get $m) (i32.const 6))))
              (local.set $k (i32.const 0))
              (loop $eight
                (f64.store (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3)))
                  (f64.add
                    (f64.mul (f64.load (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3))))
                      (local.get $forget))
                    (f64.load (i32.add (global.get $g_NUM) (i32.shl (local.get $k) (i32.const 3))))))
                (br_if $eight (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 8))))))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  (if (local.get $read)  ;; the kept count: one a pass that took the sums
    (then
      (i64.store offset=640 (global.get $GW5) (i64.add (i64.load offset=640 (global.get $GW5)) (i64.const 1))))))

;; $g_pass() -> f64: THE PASS UNDER THE SPREAD (B6; referee `Mirror::g_pass`). Mode 1: the places kept, the step's
;; draws, the law's pass on the plus side and on the minus side, the places back, at a k-th step that is a whole look
;; the middle's pass for V, then $g_finish and the mean potential. Mode 2: at such a step the two sides for V_s,
;; $g_finish for the own sums' reading, and the middle's pass last, whose pushes and potential stand.
;; Result: the size that $m_step sums.
;; Reads n5, steps5, epot5, mode, every, the last steps. Writes $R5 and back, $F5, epot5, the gap's sums.
;; Must not break: the gap takes a reading once a step, and the own sums one; the middle's pass comes after both
;; sides and before $F5 is written; under mode 2 the middle's pass writes $F5 last.
(func $g_pass (result f64)
  (local $n i32) (local $bytes i32) (local $step i64) (local $mode i32) (local $every i64) (local $whole i32)
  (local $look i32) (local $a f64) (local $b f64) (local $c f64) (local $ep f64) (local $em f64) (local $vs f64)
  (local $size f64) (local $gap f64) (local $g i32)
  (local.set $g (global.get $GW5))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $bytes (i32.mul (local.get $n) (i32.const 72)))
  (local.set $step (i64.load offset=672 (global.get $HEAD0)))  ;; steps5
  (local.set $mode (i32.load offset=8 (local.get $g)))
  (local.set $every (i64.extend_i32_s (i32.load offset=20 (local.get $g))))
  (local.set $whole (call $g_whole))
  (if (i64.gt_s (local.get $every) (i64.const 0))
    (then
      (local.set $look
        (i32.and
          (i32.and (i64.eqz (i64.rem_s (local.get $step) (local.get $every))) (local.get $whole))
          (i64.ne (local.get $step) (i64.load offset=40 (local.get $g)))))))  ;; the step of the last gap
  (if (i32.and (i32.eq (local.get $mode) (i32.const 2)) (i32.eqz (local.get $look)))
    (then
      (local.set $a (call $m_pass0))
      (call $g_bind (local.get $whole))
      (return (local.get $a))))
  (call $g_draws (local.get $step) (local.get $n))
  (call $m_copy (global.get $g_KEPT) (global.get $R5) (local.get $bytes))
  (call $g_lay (f64.const 1.0))
  (local.set $a (call $m_pass0))
  (call $g_bind (local.get $whole))
  (call $m_copy (global.get $g_PLUS) (global.get $F5) (local.get $bytes))
  (local.set $ep (f64.load offset=752 (global.get $HEAD0)))  ;; epot5
  (call $g_lay (f64.const -1.0))
  (local.set $b (call $m_pass0))
  (call $g_bind (local.get $whole))
  (call $m_copy (global.get $g_MINUS) (global.get $F5) (local.get $bytes))
  (local.set $em (f64.load offset=752 (global.get $HEAD0)))  ;; epot5
  (call $m_copy (global.get $R5) (global.get $g_KEPT) (local.get $bytes))
  (local.set $vs (f64.mul (f64.const 0.5) (f64.add (local.get $ep) (local.get $em))))
  (local.set $size (f64.mul (f64.const 0.5) (f64.add (local.get $a) (local.get $b))))
  (if (i32.or (local.get $look) (i32.eq (local.get $mode) (i32.const 2)))
    (then
      (if (i32.eq (local.get $mode) (i32.const 2))
        (then
          (call $g_finish (i64.ne (local.get $step) (i64.load offset=48 (local.get $g))))  ;; the last sums' step
          (i64.store offset=48 (local.get $g) (local.get $step))))
      (local.set $c (call $m_pass0))
      (call $g_bind (local.get $whole))
      (local.set $gap (f64.sub (local.get $vs) (f64.load offset=752 (global.get $HEAD0))))  ;; epot5
      (i64.store offset=160 (local.get $g) (i64.add (i64.load offset=160 (local.get $g)) (i64.const 1)))  ;; looks
      (f64.store offset=168 (local.get $g) (f64.add (f64.load offset=168 (local.get $g)) (local.get $gap)))
      (f64.store offset=176 (local.get $g)
        (f64.add (f64.load offset=176 (local.get $g)) (f64.mul (local.get $gap) (local.get $gap))))
      (f64.store offset=184 (local.get $g) (local.get $vs))
      (f64.store offset=192 (local.get $g) (f64.load offset=752 (global.get $HEAD0)))  ;; epot5
      (i64.store offset=40 (local.get $g) (local.get $step))
      (if (i32.eq (local.get $mode) (i32.const 2)) (then (local.set $size (local.get $c))))))
  (if (i32.eq (local.get $mode) (i32.const 1))
    (then
      (call $g_finish (i64.ne (local.get $step) (i64.load offset=48 (local.get $g))))  ;; the step of the last sums
      (i64.store offset=48 (local.get $g) (local.get $step))
      (if (local.get $whole)
        (then (f64.store offset=752 (global.get $HEAD0) (local.get $vs))))))  ;; epot5
  (local.get $size))

;; ---------------------------------------------------------------------------------------------
;; SPREAD.md B8: the baths

;; $g_motion(m): the framed molecule m's travel, into $g_VC, and its turning about its own three axes, into $g_OM
;; (B8; referee `Mirror::g_motion`), the count's reading. Reads the frame, $V5, the masses.
;; Must not break: the arms start at the oxygen, for the momenta about the travel sum to nothing.
(func $g_motion (param $m i32)
  (local $v i32) (local $i i32) (local $mo f64) (local $mh f64) (local $fr i32)
  (local.set $fr (global.get $g_FR))
  (local.set $v (i32.add (global.get $V5) (i32.mul (local.get $m) (i32.const 72))))
  (local.set $mo (f64.load offset=224 (global.get $GW5)))
  (local.set $mh (f64.load offset=232 (global.get $GW5)))
  (loop $l
    (f64.store (i32.add (global.get $g_VC) (local.get $i))
      (f64.mul
        (f64.add
          (f64.add (f64.mul (local.get $mo) (f64.load offset=0 (i32.add (local.get $v) (local.get $i))))
            (f64.mul (local.get $mh) (f64.load offset=24 (i32.add (local.get $v) (local.get $i)))))
          (f64.mul (local.get $mh) (f64.load offset=48 (i32.add (local.get $v) (local.get $i)))))
        (f64.load offset=248 (global.get $GW5))))
    (br_if $l (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
  ;; la = a x (v1 - V) in T1, lb = b x (v2 - V) in T2, l = mh (la + lb) in T1
  (call $g_sub (global.get $g_T1) (i32.add (local.get $v) (i32.const 24)) (global.get $g_VC))
  (call $g_cross (global.get $g_T1) (i32.add (local.get $fr) (i32.const 168)) (global.get $g_T1))
  (call $g_sub (global.get $g_T2) (i32.add (local.get $v) (i32.const 48)) (global.get $g_VC))
  (call $g_cross (global.get $g_T2) (i32.add (local.get $fr) (i32.const 192)) (global.get $g_T2))
  (local.set $i (i32.const 0))
  (loop $l
    (f64.store (i32.add (global.get $g_T1) (local.get $i))
      (f64.mul (local.get $mh)
        (f64.add (f64.load (i32.add (global.get $g_T1) (local.get $i)))
          (f64.load (i32.add (global.get $g_T2) (local.get $i))))))
    (br_if $l (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
  (f64.store offset=0 (global.get $g_OM)
    (f64.mul (call $g_dot (global.get $g_T1) (local.get $fr)) (f64.load offset=280 (global.get $GW5))))
  (f64.store offset=8 (global.get $g_OM)
    (f64.mul (call $g_dot (global.get $g_T1) (i32.add (local.get $fr) (i32.const 24)))
      (f64.load offset=288 (global.get $GW5))))
  (f64.store offset=16 (global.get $g_OM)
    (f64.mul (call $g_dot (global.get $g_T1) (i32.add (local.get $fr) (i32.const 48)))
      (f64.load offset=296 (global.get $GW5)))))

;; $g_rate(q) -> f64: the rate of the noise of kind q, a ps: travel's, or the turnings' (B8'; referee
;; `Mirror::g_rate`).
(func $g_rate (param $q i32) (result f64)
  (f64.load offset=368 (i32.add (global.get $GW5) (i32.shl (i32.ne (local.get $q) (i32.const 0)) (i32.const 3)))))

;; $g_noises(held): THE BATHS' DRAWS of the step under way, steps5 + 1 until its forces, into the noise's region (B8';
;; referee `Mirror::g_noises` and `bath_word`): six a molecule, motions 6 to 11, each one of three values by its word modulo
;; 6; where held, travel's draws less their mean over the molecules, axis by axis.
;; Reads seed, steps5, n5. Writes the noise's region.
;; Must not break: a bath's key has bit 32 of its number set, so it is no side's key at any step; the kind of the
;; sides' draw is not read here.
(func $g_noises (param $held i32)
  (local $of i64) (local $n i32) (local $m i32) (local $q i32) (local $p i32) (local $r i64) (local $c i32)
  (local $s f64) (local $mean f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $of (call $g_step_word (i64.add (i64.load offset=672 (global.get $HEAD0)) (i64.const 1))))  ;; steps5
  (local.set $p (global.get $g_NOISE))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $q (i32.const 0))
      (loop $six
        (local.set $r
          (i64.rem_u
            (call $g_mix
              (i64.xor (local.get $of)
                (i64.mul (i64.const 0xD1B54A32D192ED03)
                  (i64.or (i64.const 0x100000000)
                    (i64.extend_i32_u
                      (i32.add (i32.mul (local.get $m) (i32.const 6)) (i32.add (local.get $q) (i32.const 7))))))))
            (i64.const 6)))
        (f64.store (local.get $p)
          (select (f64.const -0x1.bb67ae8584caap+0)
            (select (f64.const 0x1.bb67ae8584caap+0) (f64.const 0.0) (i64.eq (local.get $r) (i64.const 1)))
            (i64.eqz (local.get $r))))
        (local.set $p (i32.add (local.get $p) (i32.const 8)))
        (br_if $six (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (i32.const 6))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  (if (i32.eqz (local.get $held)) (then (return)))
  (loop $axes
    (local.set $s (f64.const 0.0))
    (local.set $p (i32.add (global.get $g_NOISE) (i32.shl (local.get $c) (i32.const 3))))
    (local.set $m (i32.const 0))
    (block $d
      (loop $l
        (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
        (local.set $s
          (f64.add (local.get $s) (f64.load (i32.add (local.get $p) (i32.mul (local.get $m) (i32.const 48))))))
        (local.set $m (i32.add (local.get $m) (i32.const 1)))
        (br $l)))
    (local.set $mean (f64.div (local.get $s) (f64.convert_i32_s (local.get $n))))
    (local.set $m (i32.const 0))
    (block $d
      (loop $l
        (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
        (f64.store (i32.add (local.get $p) (i32.mul (local.get $m) (i32.const 48)))
          (f64.sub (f64.load (i32.add (local.get $p) (i32.mul (local.get $m) (i32.const 48)))) (local.get $mean)))
        (local.set $m (i32.add (local.get $m) (i32.const 1)))
        (br $l)))
    (br_if $axes (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (i32.const 3)))))

;; $g_mid() -> i32: 1 where the four baths stand and a rate of the noise is over 0.0: the step's travel goes in two
;; halves with $g_bath between them (B8''; referee `Mirror::g_mid`).
(func $g_mid (result i32)
  (i32.and
    (i32.and
      (i32.and (i32.ne (i32.load offset=16 (global.get $GW5)) (i32.const 0))  ;; baths
        (i32.ne (i32.load offset=728 (global.get $HEAD0)) (i32.const 0)))  ;; bath_on5
      (call $g_started))
    (i32.or (f64.gt (call $g_rate (i32.const 0)) (f64.const 0.0))
      (f64.gt (call $g_rate (i32.const 1)) (f64.const 0.0)))))

;; $g_bath(dt) -> i32: THE FOUR BATHS in the place of the step's one (B8 and B8'; referee `Mirror::g_bath`). The
;; heats of travel and of the three turnings from the half-step velocities. A kind's bath stands at the step's bath
;; plus the kind's shift.
;;   A kind whose rate of noise is 0.0 has its factor, the step's own lambda on its own heat, and its motion gains
;;   (lambda - 1) times itself. Under a hold its shift gains (dt / hold) (bath - heat).
;;   A kind whose rate is over 0.0 has a step of the bath's own: v' = e v + a xi, e = exp(-rate dt),
;;   a = sqrt((1 - e^2) kB T_k ACCEL / m), T_k at 0.0 where it is under 0.0, xi the bath's draw. Its heat is half
;;   the sum of the heats before the draw and after it, and under a hold its shift gains from that heat.
;;   With a rate over 0.0 the four stand between the two halves of the step's travel ($g_mid), where a spring's
;;   velocity holds the bath's heat before the draw and after it (lean/CIRISHolon/Bath.lean). With both rates at 0.0
;;   they stand at the step's end.
;;   A site's velocity gains (V' - V) + sum (omega_k' - omega_k) (e_k x arm).
;;   dt: the step, ps. Result: 1 where the four have run, 0 where they do not stand, and nothing is written.
;; Reads baths, bath_on5, bath_t0, bath_tau, khold, the hold, the rates, $R5, $V5. Writes $V5, ekin5, the heats,
;; their sums and count, the shifts, the noise's region.
;; Must not break: travel has three degrees fewer where the bench holds the drift; a factor's shift takes the heat
;; before the factor, the same heat that the factor is formed on; with both rates at 0.0 no draw is made and every
;; bit is the second edition's.
(func $g_bath (param $dt f64) (result i32)
  (local $n i32) (local $m i32) (local $q i32) (local $a i32) (local $i i32) (local $deg i32) (local $pv i32)
  (local $heat f64) (local $t f64) (local $arg f64) (local $unit f64) (local $l0 f64) (local $g i32)
  (local $hold f64) (local $shift f64) (local $tb f64) (local $e f64) (local $to f64) (local $z i32)
  (local $r0 f64) (local $r1 f64)
  (local.set $g (global.get $GW5))
  (local.set $hold (f64.load offset=328 (local.get $g)))
  (if (i32.eqz
        (i32.and
          (i32.and (i32.ne (i32.load offset=16 (local.get $g)) (i32.const 0))  ;; baths
            (i32.ne (i32.load offset=728 (global.get $HEAD0)) (i32.const 0)))  ;; bath_on5
          (call $g_started)))
    (then (return (i32.const 0))))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $r0 (call $g_rate (i32.const 0)))
  (local.set $r1 (call $g_rate (i32.const 1)))
  (call $m_zero (global.get $g_SUM) (i32.const 32))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (call $g_frame (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72))))
      (call $g_motion (local.get $m))
      (f64.store offset=0 (global.get $g_SUM)
        (f64.add (f64.load offset=0 (global.get $g_SUM)) (call $g_dot (global.get $g_VC) (global.get $g_VC))))
      (local.set $q (i32.const 0))
      (loop $three
        (local.set $t (f64.load (i32.add (global.get $g_OM) (i32.shl (local.get $q) (i32.const 3)))))
        (f64.store offset=8 (i32.add (global.get $g_SUM) (i32.shl (local.get $q) (i32.const 3)))
          (f64.add (f64.load offset=8 (i32.add (global.get $g_SUM) (i32.shl (local.get $q) (i32.const 3))))
            (f64.mul (local.get $t) (local.get $t))))
        (br_if $three (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (i32.const 3))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  (local.set $unit (f64.mul (global.get $m_ACCEL) (global.get $m_KB)))
  (local.set $q (i32.const 0))
  (loop $kinds
    (local.set $deg (local.get $n))
    (if (i32.eqz (local.get $q))
      (then
        (local.set $deg
          (i32.sub (i32.mul (local.get $n) (i32.const 3))
            (select (i32.const 3) (i32.const 0) (i32.load offset=8 (global.get $KB5)))))))  ;; khold
    (local.set $heat
      (f64.div
        (f64.mul (call $g_mass_of (local.get $q))
          (f64.load (i32.add (global.get $g_SUM) (i32.shl (local.get $q) (i32.const 3)))))
        (f64.mul (local.get $unit) (f64.convert_i32_s (local.get $deg)))))
    (local.set $shift (f64.load offset=336 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3)))))
    (local.set $tb (f64.add (f64.load offset=736 (global.get $HEAD0)) (local.get $shift)))  ;; bath_t0
    (if (f64.gt (call $g_rate (local.get $q)) (f64.const 0.0))
      (then
        ;; the bath's own step: what it keeps of the motion, and the size of its draw
        (local.set $tb (select (local.get $tb) (f64.const 0.0) (f64.gt (local.get $tb) (f64.const 0.0))))
        (local.set $e (call $l_exp (f64.neg (f64.mul (call $g_rate (local.get $q)) (local.get $dt)))))
        (f64.store (i32.add (global.get $g_KEEP) (i32.shl (local.get $q) (i32.const 3))) (local.get $e))
        (f64.store (i32.add (global.get $g_AMP) (i32.shl (local.get $q) (i32.const 3)))
          (f64.sqrt
            (f64.div
              (f64.mul (f64.sub (f64.const 1.0) (f64.mul (local.get $e) (local.get $e)))
                (f64.mul (local.get $unit) (local.get $tb)))
              (call $g_mass_of (local.get $q)))))
        (f64.store (i32.add (global.get $g_BEF) (i32.shl (local.get $q) (i32.const 3))) (local.get $heat)))
      (else
        (local.set $t (select (local.get $heat) (f64.const 1.0) (f64.gt (local.get $heat) (f64.const 1.0))))
        (local.set $tb (select (local.get $tb) (f64.const 1.0) (f64.gt (local.get $tb) (f64.const 1.0))))
        (local.set $arg
          (f64.add (f64.const 1.0)
            (f64.mul (f64.div (local.get $dt) (f64.load offset=744 (global.get $HEAD0)))  ;; bath_tau
              (f64.sub (f64.div (local.get $tb) (local.get $t)) (f64.const 1.0)))))
        (f64.store (i32.add (global.get $g_LAM) (i32.shl (local.get $q) (i32.const 3)))
          (f64.sqrt (select (local.get $arg) (f64.const 0.0) (f64.gt (local.get $arg) (f64.const 0.0)))))
        (f64.store offset=88 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3))) (local.get $heat))
        (f64.store offset=120 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3)))
          (f64.add (f64.load offset=120 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3))))
            (local.get $heat)))
        (if (f64.gt (local.get $hold) (f64.const 0.0))
          (then
            (f64.store offset=336 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3)))
              (f64.add (local.get $shift)
                (f64.mul (f64.div (local.get $dt) (local.get $hold))
                  (f64.sub (f64.load offset=736 (global.get $HEAD0)) (local.get $heat)))))))))  ;; bath_t0
    (br_if $kinds (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (i32.const 4))))
  (i64.store offset=152 (local.get $g) (i64.add (i64.load offset=152 (local.get $g)) (i64.const 1)))  ;; the count
  (if (i32.or (f64.gt (local.get $r0) (f64.const 0.0)) (f64.gt (local.get $r1) (f64.const 0.0)))
    (then (call $g_noises (i32.load offset=8 (global.get $KB5)))))  ;; khold
  (call $m_zero (global.get $g_AFT) (i32.const 32))
  (local.set $l0 (f64.sub (f64.load offset=0 (global.get $g_LAM)) (f64.const 1.0)))
  (local.set $m (i32.const 0))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (call $g_frame (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72))))
      (call $g_motion (local.get $m))
      (local.set $z (i32.add (global.get $g_NOISE) (i32.mul (local.get $m) (i32.const 48))))
      ;; travel's gain in $g_DV
      (local.set $i (i32.const 0))
      (if (f64.gt (local.get $r0) (f64.const 0.0))
        (then
          (loop $axes
            (local.set $to
              (f64.add
                (f64.mul (f64.load offset=0 (global.get $g_KEEP))
                  (f64.load (i32.add (global.get $g_VC) (local.get $i))))
                (f64.mul (f64.load offset=0 (global.get $g_AMP)) (f64.load (i32.add (local.get $z) (local.get $i))))))
            (f64.store (i32.add (global.get $g_TO) (local.get $i)) (local.get $to))
            (f64.store (i32.add (global.get $g_DV) (local.get $i))
              (f64.sub (local.get $to) (f64.load (i32.add (global.get $g_VC) (local.get $i)))))
            (br_if $axes (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
          (f64.store offset=0 (global.get $g_AFT)
            (f64.add (f64.load offset=0 (global.get $g_AFT)) (call $g_dot (global.get $g_TO) (global.get $g_TO)))))
        (else
          (loop $axes
            (f64.store (i32.add (global.get $g_DV) (local.get $i))
              (f64.mul (local.get $l0) (f64.load (i32.add (global.get $g_VC) (local.get $i)))))
            (br_if $axes (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))))
      ;; the turnings' gains in $g_DOM
      (if (f64.gt (local.get $r1) (f64.const 0.0))
        (then
          (local.set $i (i32.const 0))
          (loop $turns
            (local.set $to
              (f64.add
                (f64.mul (f64.load offset=8 (i32.add (global.get $g_KEEP) (local.get $i)))
                  (f64.load (i32.add (global.get $g_OM) (local.get $i))))
                (f64.mul (f64.load offset=8 (i32.add (global.get $g_AMP) (local.get $i)))
                  (f64.load offset=24 (i32.add (local.get $z) (local.get $i))))))
            (f64.store (i32.add (global.get $g_DOM) (local.get $i))
              (f64.sub (local.get $to) (f64.load (i32.add (global.get $g_OM) (local.get $i)))))
            (f64.store offset=8 (i32.add (global.get $g_AFT) (local.get $i))
              (f64.add (f64.load offset=8 (i32.add (global.get $g_AFT) (local.get $i)))
                (f64.mul (local.get $to) (local.get $to))))
            (br_if $turns (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24)))))
        (else
          (f64.store offset=0 (global.get $g_DOM)
            (f64.mul (f64.sub (f64.load offset=8 (global.get $g_LAM)) (f64.const 1.0))
              (f64.load offset=0 (global.get $g_OM))))
          (f64.store offset=8 (global.get $g_DOM)
            (f64.mul (f64.sub (f64.load offset=16 (global.get $g_LAM)) (f64.const 1.0))
              (f64.load offset=8 (global.get $g_OM))))
          (f64.store offset=16 (global.get $g_DOM)
            (f64.mul (f64.sub (f64.load offset=24 (global.get $g_LAM)) (f64.const 1.0))
              (f64.load offset=16 (global.get $g_OM))))))
      (call $g_along (global.get $g_T2) (f64.load offset=0 (global.get $g_DOM))
        (f64.load offset=8 (global.get $g_DOM)) (f64.load offset=16 (global.get $g_DOM)))
      (local.set $a (i32.const 0))
      (loop $sites
        (call $g_cross (global.get $g_T1) (global.get $g_T2)
          (i32.add (i32.add (global.get $g_FR) (i32.const 96)) (i32.mul (local.get $a) (i32.const 24))))
        (local.set $pv
          (i32.add (i32.add (global.get $V5) (i32.mul (local.get $m) (i32.const 72)))
            (i32.mul (local.get $a) (i32.const 24))))
        (local.set $i (i32.const 0))
        (loop $axes
          (f64.store (i32.add (local.get $pv) (local.get $i))
            (f64.add (f64.load (i32.add (local.get $pv) (local.get $i)))
              (f64.add (f64.load (i32.add (global.get $g_DV) (local.get $i)))
                (f64.load (i32.add (global.get $g_T1) (local.get $i))))))
          (br_if $axes (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
        (br_if $sites (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (i32.const 3))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  ;; a bath with noise: its heat is half the sum of the heats before its draw and after it, and the steer's
  (local.set $q (i32.const 0))
  (loop $kinds
    (if (f64.gt (call $g_rate (local.get $q)) (f64.const 0.0))
      (then
        (local.set $deg (local.get $n))
        (if (i32.eqz (local.get $q))
          (then
            (local.set $deg
              (i32.sub (i32.mul (local.get $n) (i32.const 3))
                (select (i32.const 3) (i32.const 0) (i32.load offset=8 (global.get $KB5)))))))  ;; khold
        (local.set $heat
          (f64.mul (f64.const 0.5)
            (f64.add (f64.load (i32.add (global.get $g_BEF) (i32.shl (local.get $q) (i32.const 3))))
              (f64.div
                (f64.mul (call $g_mass_of (local.get $q))
                  (f64.load (i32.add (global.get $g_AFT) (i32.shl (local.get $q) (i32.const 3)))))
                (f64.mul (local.get $unit) (f64.convert_i32_s (local.get $deg)))))))
        (f64.store offset=88 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3))) (local.get $heat))
        (f64.store offset=120 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3)))
          (f64.add (f64.load offset=120 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3))))
            (local.get $heat)))
        (if (f64.gt (local.get $hold) (f64.const 0.0))
          (then
            (f64.store offset=336 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3)))
              (f64.add (f64.load offset=336 (i32.add (local.get $g) (i32.shl (local.get $q) (i32.const 3))))
                (f64.mul (f64.div (local.get $dt) (local.get $hold))
                  (f64.sub (f64.load offset=736 (global.get $HEAD0)) (local.get $heat)))))))))  ;; bath_t0
    (br_if $kinds (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (i32.const 4))))
  (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))  ;; ekin5
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; SPREAD.md B11: the calls

;; $g_start(kind, seed) -> i32 (export "g_start"): BEGIN. The words cleared past the refusals, the kind of draw and
;; the seed kept, the molecule's masses, moments and unit of action formed as the count forms them, the draws and
;; the own sums cleared (referee `Mirror::g_start`). The mode stays 0: the walk goes as it stood until g_mode.
;;   kind: 1 coins, 2 three values. seed: its 32 bits, read without a sign.
;; Result: the scene's molecules; -1 when refused, by the first code that holds: 1, 2, 8.
(func $g_start (export "g_start") (param $kind i32) (param $seed i32) (result i32)
  (local $g i32) (local $n i32) (local $rec i32) (local $mo f64) (local $mh f64) (local $mt f64) (local $arm f64)
  (local $two f64) (local $xh f64) (local $up f64) (local $zc f64) (local $zh f64) (local $ix f64) (local $iz f64)
  (if (call $u_no_water) (then (return (call $g_refuse (i32.const 1)))))
  (if (i32.gt_u (i32.sub (local.get $kind) (i32.const 1)) (i32.const 1))
    (then (return (call $g_refuse (i32.const 2)))))
  (if (i32.eqz (i32.load offset=0 (global.get $LW5))) (then (return (call $g_refuse (i32.const 8)))))  ;; llaw
  (local.set $g (global.get $GW5))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $rec
    (i32.add (i32.add (global.get $LBANK5) (i32.const 32))
      (i32.mul (i32.load offset=0 (global.get $LW5)) (i32.const 320))))  ;; llaw
  (local.set $mo (call $m_mass (global.get $MOLTYPE5) (i32.const 0)))
  (local.set $mh (call $m_mass (global.get $MOLTYPE5) (i32.const 1)))
  (local.set $mt (call $m_mtot (global.get $MOLTYPE5)))
  (local.set $arm (f64.load offset=80 (global.get $MOLTYPE5)))  ;; the first constraint's distance
  (local.set $two (f64.mul (f64.const 2.0) (local.get $mh)))
  (local.set $xh (f64.mul (f64.const 0.5) (f64.load offset=112 (global.get $MOLTYPE5))))  ;; the third's
  (local.set $up
    (f64.sqrt (f64.sub (f64.mul (local.get $arm) (local.get $arm)) (f64.mul (local.get $xh) (local.get $xh)))))
  (local.set $zc (f64.div (f64.mul (local.get $two) (local.get $up)) (local.get $mt)))
  (local.set $zh (f64.sub (local.get $up) (local.get $zc)))
  (local.set $ix
    (f64.add (f64.mul (local.get $mo) (f64.mul (local.get $zc) (local.get $zc)))
      (f64.mul (local.get $two) (f64.mul (local.get $zh) (local.get $zh)))))
  (local.set $iz (f64.mul (local.get $two) (f64.mul (local.get $xh) (local.get $xh))))
  (call $m_zero (i32.add (local.get $g) (i32.const 8)) (i32.const 504))
  (call $m_zero (i32.add (local.get $g) (i32.const 512)) (i32.const 136))  ;; the kept sums and their count
  (i32.store offset=12 (local.get $g) (local.get $kind))
  (i32.store offset=28 (local.get $g) (local.get $n))
  (i64.store offset=32 (local.get $g) (i64.extend_i32_u (local.get $seed)))
  (i64.store offset=40 (local.get $g) (i64.const -1))
  (i64.store offset=48 (local.get $g) (i64.const -1))
  (f64.store offset=224 (local.get $g) (local.get $mo))
  (f64.store offset=232 (local.get $g) (local.get $mh))
  (f64.store offset=240 (local.get $g) (local.get $mt))
  (f64.store offset=248 (local.get $g) (f64.div (f64.const 1.0) (local.get $mt)))
  (f64.store offset=256 (local.get $g) (local.get $ix))
  (f64.store offset=264 (local.get $g) (f64.add (local.get $ix) (local.get $iz)))
  (f64.store offset=272 (local.get $g) (local.get $iz))
  (f64.store offset=280 (local.get $g) (f64.div (f64.const 1.0) (local.get $ix)))
  (f64.store offset=288 (local.get $g) (f64.div (f64.const 1.0) (f64.add (local.get $ix) (local.get $iz))))
  (f64.store offset=296 (local.get $g) (f64.div (f64.const 1.0) (local.get $iz)))
  (f64.store offset=304 (local.get $g)  ;; the unit of action
    (f64.mul (f64.load offset=40 (local.get $rec))  ;; unit_l
      (f64.sqrt
        (f64.div (f64.load offset=32 (local.get $rec))  ;; unit_e
          (f64.mul (global.get $m_ACCEL) (global.get $u_ME))))))
  (f64.store offset=312 (local.get $g) (f64.div (local.get $mh) (local.get $mt)))
  (i32.store offset=320 (local.get $g) (i32.const 1))
  (call $m_zero (global.get $g_KEPT) (i32.mul (local.get $n) (i32.const 72)))
  (call $m_zero (global.get $g_PLUS) (i32.mul (local.get $n) (i32.const 72)))
  (call $m_zero (global.get $g_MINUS) (i32.mul (local.get $n) (i32.const 72)))
  (call $m_zero (global.get $g_SIDE) (i32.mul (local.get $n) (i32.const 72)))
  (call $m_zero (global.get $g_DRAW) (i32.mul (local.get $n) (i32.const 48)))
  (call $m_zero (global.get $g_OWN) (i32.mul (local.get $n) (i32.const 64)))
  (call $m_zero (global.get $g_HOME) (i32.mul (local.get $n) (i32.const 24)))
  (call $m_zero (global.get $g_NOISE) (i32.mul (local.get $n) (i32.const 48)))
  (local.get $n))

;; $g_mode(mode) -> i32 (export "g_mode"): 0 the walk as it stood, 1 the spread walk, 2 the classical walk with the
;; sides read at the gap's steps (referee `Mirror::g_mode`). Result: 0; -1 when refused, code 3 or 4.
(func $g_mode (export "g_mode") (param $mode i32) (result i32)
  (if (i32.eqz (call $g_started)) (then (return (call $g_refuse (i32.const 3)))))
  (if (i32.gt_u (local.get $mode) (i32.const 2)) (then (return (call $g_refuse (i32.const 4)))))
  (i32.store offset=8 (global.get $GW5) (local.get $mode))
  (i32.const 0))

;; $g_widths(a0, a1, a2, a3) -> i32 (export "g_widths"): the squares of one width a kind, travel's in angstrom^2
;; and the turnings' about x, y, z in rad^2 (B7; referee `Mirror::g_widths`). Their roots are kept.
;; Result: 0; -1 when refused, code 3, or 4 where one is under 0.0, travel's over 1.0 or the turnings' sum over 1/9.
(func $g_widths (export "g_widths") (param $a0 f64) (param $a1 f64) (param $a2 f64) (param $a3 f64) (result i32)
  (if (i32.eqz (call $g_started)) (then (return (call $g_refuse (i32.const 3)))))
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and (f64.ge (local.get $a0) (f64.const 0.0)) (f64.ge (local.get $a1) (f64.const 0.0)))
            (i32.and (f64.ge (local.get $a2) (f64.const 0.0)) (f64.ge (local.get $a3) (f64.const 0.0))))
          (i32.and (f64.le (local.get $a0) (f64.const 1.0))
            (f64.le (f64.add (f64.add (local.get $a1) (local.get $a2)) (local.get $a3))
              (f64.div (f64.const 1.0) (f64.const 9.0))))))
    (then (return (call $g_refuse (i32.const 4)))))
  (f64.store offset=56 (global.get $GW5) (f64.sqrt (local.get $a0)))
  (f64.store offset=64 (global.get $GW5) (f64.sqrt (local.get $a1)))
  (f64.store offset=72 (global.get $GW5) (f64.sqrt (local.get $a2)))
  (f64.store offset=80 (global.get $GW5) (f64.sqrt (local.get $a3)))
  (i32.const 0))

;; $g_own(on, t, keep) -> i32 (export "g_own"): each molecule's own widths from its own springs at t kelvin, the
;; sums kept over keep steps; on 0 gives the widths back to g_widths (B7; referee `Mirror::g_own`). The sums are
;; cleared where own was off.
;; Result: 0; -1 when refused: 3; 5 a temperature out of 1 to 10,000 K or so low that the free widths pass the
;; bounds of g_widths; 6 keep out of 1 to 1,000,000.
(func $g_own (export "g_own") (param $on i32) (param $t f64) (param $keep f64) (result i32)
  (local $g i32) (local $f0 f64) (local $f1 f64) (local $f2 f64) (local $f3 f64)
  (local.set $g (global.get $GW5))
  (if (i32.eqz (call $g_started)) (then (return (call $g_refuse (i32.const 3)))))
  (if (i32.eqz (local.get $on))
    (then
      (i32.store offset=24 (local.get $g) (i32.const 0))
      (return (i32.const 0))))
  (if (i32.eqz (i32.and (f64.ge (local.get $t) (f64.const 1.0)) (f64.le (local.get $t) (f64.const 10000.0))))
    (then (return (call $g_refuse (i32.const 5)))))
  (if (i32.eqz (i32.and (f64.ge (local.get $keep) (f64.const 1.0)) (f64.le (local.get $keep) (f64.const 1000000.0))))
    (then (return (call $g_refuse (i32.const 6)))))
  (local.set $f0 (call $g_wide_of (f64.const 0.0) (call $g_mass_of (i32.const 0)) (local.get $t)))
  (local.set $f1 (call $g_wide_of (f64.const 0.0) (call $g_mass_of (i32.const 1)) (local.get $t)))
  (local.set $f2 (call $g_wide_of (f64.const 0.0) (call $g_mass_of (i32.const 2)) (local.get $t)))
  (local.set $f3 (call $g_wide_of (f64.const 0.0) (call $g_mass_of (i32.const 3)) (local.get $t)))
  (if (i32.eqz
        (i32.and (f64.le (local.get $f0) (f64.const 1.0))
          (f64.le (f64.add (f64.add (local.get $f1) (local.get $f2)) (local.get $f3))
            (f64.div (f64.const 1.0) (f64.const 9.0)))))
    (then (return (call $g_refuse (i32.const 5)))))
  (if (i32.eqz (i32.load offset=24 (local.get $g)))
    (then (call $m_zero (global.get $g_OWN) (i32.shl (i32.load offset=640 (global.get $HEAD0)) (i32.const 6)))))
  (i32.store offset=24 (local.get $g) (i32.const 1))
  (f64.store offset=200 (local.get $g) (local.get $t))
  (f64.store offset=208 (local.get $g) (f64.sub (f64.const 1.0) (f64.div (f64.const 1.0) (local.get $keep))))
  (i32.const 0))

;; $g_baths(on, hold) -> i32 (export "g_baths"): the four baths in the place of the step's one, where that one is
;; on, each steered over hold ps to its kind's own heat; a hold of 0.0 steers none (B8; referee `Mirror::g_baths`).
;; The four shifts start at 0.0 K.
;; Result: 0; -1 when refused, code 3, or 4 where the hold is not 0.0 and not from 0.01 to 1,000 ps.
(func $g_baths (export "g_baths") (param $on i32) (param $hold f64) (result i32)
  (if (i32.eqz (call $g_started)) (then (return (call $g_refuse (i32.const 3)))))
  (if (i32.eqz
        (i32.or (f64.eq (local.get $hold) (f64.const 0.0))
          (i32.and (f64.ge (local.get $hold) (f64.const 0.01)) (f64.le (local.get $hold) (f64.const 1000.0)))))
    (then (return (call $g_refuse (i32.const 4)))))
  (i32.store offset=16 (global.get $GW5) (i32.ne (local.get $on) (i32.const 0)))
  (f64.store offset=328 (global.get $GW5) (local.get $hold))
  (call $m_zero (i32.add (global.get $GW5) (i32.const 336)) (i32.const 32))
  (i32.const 0))

;; $g_noise(g0, g1) -> i32 (export "g_noise"): THE RATES OF THE BATHS' NOISE, a ps: g0 travel's, g1 the three
;; turnings' (B8'; referee `Mirror::g_noise`). A kind whose rate is over 0.0 has a bath that draws its own noise in
;; the place of its factor; with both at 0.0 the baths are the factors alone. A start sets both to 0.0.
;; Result: 0; -1 when refused, code 3, or 4 where a rate is not from 0.0 to 1,000 a ps.
(func $g_noise (export "g_noise") (param $g0 f64) (param $g1 f64) (result i32)
  (if (i32.eqz (call $g_started)) (then (return (call $g_refuse (i32.const 3)))))
  (if (i32.eqz
        (i32.and
          (i32.and (f64.ge (local.get $g0) (f64.const 0.0)) (f64.le (local.get $g0) (f64.const 1000.0)))
          (i32.and (f64.ge (local.get $g1) (f64.const 0.0)) (f64.le (local.get $g1) (f64.const 1000.0)))))
    (then (return (call $g_refuse (i32.const 4)))))
  (f64.store offset=368 (global.get $GW5) (local.get $g0))
  (f64.store offset=376 (global.get $GW5) (local.get $g1))
  (i32.const 0))

;; $g_every(k) -> i32 (export "g_every"): a third look at every k-th step, none at 0 (B6; referee
;; `Mirror::g_every`). Result: 0; -1 when refused, code 3, or 6 out of 0 to 100,000.
(func $g_every (export "g_every") (param $k i32) (result i32)
  (if (i32.eqz (call $g_started)) (then (return (call $g_refuse (i32.const 3)))))
  (if (i32.gt_u (local.get $k) (i32.const 100000)) (then (return (call $g_refuse (i32.const 6)))))
  (i32.store offset=20 (global.get $GW5) (local.get $k))
  (i32.const 0))

;; $g_spring(k) -> i32 (export "g_spring"): every centre kept as a home, and a spring of k kJ/mol/angstrom^2 to it
;; in every pass of the spread; 0.0 takes it off (B10; referee `Mirror::g_spring`).
;; Result: 0; -1 when refused, code 3, or 4 out of 0 to 1e9.
(func $g_spring (export "g_spring") (param $k f64) (result i32)
  (local $n i32) (local $m i32)
  (if (i32.eqz (call $g_started)) (then (return (call $g_refuse (i32.const 3)))))
  (if (i32.eqz (i32.and (f64.ge (local.get $k) (f64.const 0.0)) (f64.le (local.get $k) (f64.const 1000000000.0))))
    (then (return (call $g_refuse (i32.const 4)))))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (call $g_centre (local.get $m) (i32.add (global.get $g_HOME) (i32.mul (local.get $m) (i32.const 24))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  (f64.store offset=216 (global.get $GW5) (local.get $k))
  (i32.const 0))

;; $g_fill(step, n) -> i32 (export "g_fill"): the draws of a step for the first n molecules, into the draws'
;; region, for a host that reads them (referee `Mirror::g_fill`). Result: n; -1 when refused, code 3, or 6 where n
;; is over the scene's.
(func $g_fill (export "g_fill") (param $step i32) (param $n i32) (result i32)
  (if (i32.eqz (call $g_started)) (then (return (call $g_refuse (i32.const 3)))))
  (if (i32.gt_u (local.get $n) (i32.load offset=640 (global.get $HEAD0)))  ;; n5
    (then (return (call $g_refuse (i32.const 6)))))
  (call $g_draws (i64.extend_i32_s (local.get $step)) (local.get $n))
  (local.get $n))

;; $g_draw(step, molecule, motion) -> f64 (export "g_draw"): one draw; 0.0 before a start (referee
;; `Mirror::g_draw`).
(func $g_draw (export "g_draw") (param $step i32) (param $m i32) (param $q i32) (result f64)
  (if (i32.eqz (i32.load offset=320 (global.get $GW5))) (then (return (f64.const 0.0))))  ;; started
  (call $g_value (call $g_step_word (i64.extend_i32_s (local.get $step))) (local.get $m) (local.get $q)))

;; $g_wide(k, m, t) -> f64 (export "g_wide"): the square of the width of a spring k on a mass or a moment m at t
;; kelvin (B7; referee `Mirror::g_wide`).
(func $g_wide (export "g_wide") (param $k f64) (param $m f64) (param $t f64) (result f64)
  (call $g_wide_of (local.get $k) (local.get $m) (local.get $t)))

;; $g_width(molecule, kind) -> f64 (export "g_width"): the width that a molecule is laid by, kind 0 travel's and 1
;; to 3 the turnings'; 0.0 where there is none (referee `Mirror::g_width`).
(func $g_width (export "g_width") (param $m i32) (param $q i32) (result f64)
  (if (i32.or
        (i32.or (i32.eqz (call $g_started)) (i32.ge_u (local.get $m) (i32.load offset=640 (global.get $HEAD0))))
        (i32.gt_u (local.get $q) (i32.const 3)))
    (then (return (f64.const 0.0))))
  (call $g_laid (local.get $m))
  (f64.load (i32.add (global.get $g_WV) (i32.shl (local.get $q) (i32.const 3)))))

;; $g_side(sg, sx) -> i32 (export "g_side"): THE SIDES FOR THE PUSH (B9; referee `Mirror::g_side`): the sites of
;; side sg at the step's draws, or of the middle at 0, each molecule moved whole by sx - 1 times its middle's centre
;; along x and y, into the sides' region. A host lays them in a box whose side is sx times this one.
;; Result: the molecules; -1 when refused, code 3, or 4 where sg is not -1, 0 or 1 or sx not between 0.5 and 2.
;; Must not break: the centre that is carried is the middle's, so the spread is not stretched.
(func $g_side (export "g_side") (param $sg i32) (param $sx f64) (result i32)
  (local $n i32) (local $m i32) (local $k i32) (local $from i32) (local $to i32) (local $cx f64) (local $cy f64)
  (local $carry f64)
  (if (i32.eqz (call $g_started)) (then (return (call $g_refuse (i32.const 3)))))
  (if (i32.eqz
        (i32.and (i32.le_u (i32.add (local.get $sg) (i32.const 1)) (i32.const 2))
          (i32.and (f64.gt (local.get $sx) (f64.const 0.5)) (f64.lt (local.get $sx) (f64.const 2.0)))))
    (then (return (call $g_refuse (i32.const 4)))))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (call $g_draws (i64.load offset=672 (global.get $HEAD0)) (local.get $n))  ;; steps5
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $from (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72))))
      (local.set $to (i32.add (global.get $g_SIDE) (i32.mul (local.get $m) (i32.const 72))))
      (call $g_frame (local.get $from))
      (call $g_laid (local.get $m))
      (call $g_shifts (global.get $g_SHP) (i32.add (global.get $g_DRAW) (i32.mul (local.get $m) (i32.const 48)))
        (f64.convert_i32_s (local.get $sg)))
      (local.set $cx
        (f64.mul (f64.sub (local.get $sx) (f64.const 1.0)) (f64.load offset=72 (global.get $g_FR))))
      (local.set $cy
        (f64.mul (f64.sub (local.get $sx) (f64.const 1.0)) (f64.load offset=80 (global.get $g_FR))))
      (local.set $k (i32.const 0))
      (loop $nine
        (local.set $carry
          (select (local.get $cx)
            (select (local.get $cy) (f64.const 0.0) (i32.eq (i32.rem_u (local.get $k) (i32.const 3)) (i32.const 1)))
            (i32.eqz (i32.rem_u (local.get $k) (i32.const 3)))))
        (f64.store (i32.add (local.get $to) (i32.shl (local.get $k) (i32.const 3)))
          (f64.add
            (f64.add
              (f64.add (f64.load (i32.add (local.get $from) (i32.shl (local.get $k) (i32.const 3))))
                (f64.load
                  (i32.add (global.get $g_SHP) (i32.shl (i32.rem_u (local.get $k) (i32.const 3)) (i32.const 3)))))
              (f64.load offset=24 (i32.add (global.get $g_SHP) (i32.shl (local.get $k) (i32.const 3)))))
            (local.get $carry)))
        (br_if $nine (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 9))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  (local.get $n))

;; $g_read(k) -> f64 (export "g_read"): 0 the looks; 1 and 2 the gap's sum and its squares'; 3 and 4 the last V_s
;; and V; 5 to 8 the four heats; 9 to 12 their sums; 13 their count; 14 to 17 the widths given; 18 the unit of
;; action; 19 to 21 the moments; 22 the molecule's mass; 23 to 26 the four baths' shifts, K; 27 the hold, ps; 28
;; and 29 the rates of the noise, a ps; 30 to 45 the kept sums, a kind each: 30 to 33 of w^2 num, 34 to 37 of num,
;; 38 to 41 of den, 42 to 45 of w^2; 46 the count of their passes (KEPT.md B4); 0.0 elsewhere (referee
;; `Mirror::g_read` with `sums` set).
(func $g_read (export "g_read") (param $k i32) (result f64)
  (local $g i32)
  (local.set $g (global.get $GW5))
  (if (i32.eqz (local.get $k)) (then (return (f64.convert_i64_s (i64.load offset=160 (local.get $g))))))
  (if (i32.eq (local.get $k) (i32.const 13))
    (then (return (f64.convert_i64_s (i64.load offset=152 (local.get $g))))))
  (if (i32.le_u (i32.sub (local.get $k) (i32.const 1)) (i32.const 3))  ;; 1 to 4, from @168
    (then (return (f64.load offset=160 (i32.add (local.get $g) (i32.shl (local.get $k) (i32.const 3)))))))
  (if (i32.le_u (i32.sub (local.get $k) (i32.const 5)) (i32.const 7))  ;; 5 to 12, from @88
    (then (return (f64.load offset=48 (i32.add (local.get $g) (i32.shl (local.get $k) (i32.const 3)))))))
  (if (i32.le_u (i32.sub (local.get $k) (i32.const 14)) (i32.const 3))  ;; 14 to 17, from @56
    (then
      (return
        (f64.load (i32.add (local.get $g) (i32.shl (i32.sub (local.get $k) (i32.const 7)) (i32.const 3)))))))
  (if (i32.eq (local.get $k) (i32.const 18)) (then (return (f64.load offset=304 (local.get $g)))))
  (if (i32.le_u (i32.sub (local.get $k) (i32.const 19)) (i32.const 2))  ;; 19 to 21, from @256
    (then (return (f64.load offset=104 (i32.add (local.get $g) (i32.shl (local.get $k) (i32.const 3)))))))
  (if (i32.eq (local.get $k) (i32.const 22)) (then (return (f64.load offset=240 (local.get $g)))))
  (if (i32.le_u (i32.sub (local.get $k) (i32.const 23)) (i32.const 3))  ;; 23 to 26, from @336
    (then (return (f64.load offset=152 (i32.add (local.get $g) (i32.shl (local.get $k) (i32.const 3)))))))
  (if (i32.eq (local.get $k) (i32.const 27)) (then (return (f64.load offset=328 (local.get $g)))))
  (if (i32.le_u (i32.sub (local.get $k) (i32.const 28)) (i32.const 1))  ;; 28 and 29, from @368
    (then (return (f64.load offset=144 (i32.add (local.get $g) (i32.shl (local.get $k) (i32.const 3)))))))
  (if (i32.le_u (i32.sub (local.get $k) (i32.const 30)) (i32.const 15))  ;; 30 to 45, from @512
    (then (return (f64.load offset=272 (i32.add (local.get $g) (i32.shl (local.get $k) (i32.const 3)))))))
  (if (i32.eq (local.get $k) (i32.const 46))
    (then (return (f64.convert_i64_s (i64.load offset=640 (local.get $g))))))
  (f64.const 0.0))

;; $g_eat(h, p, words) -> i64: FNV-1a 64 over whole words of 64 bits from p on.
(func $g_eat (param $h i64) (param $p i32) (param $words i32) (result i64)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (i32.shl (local.get $words) (i32.const 3))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
      (local.set $h (i64.mul (i64.xor (local.get $h) (i64.load (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $l)))
  (local.get $h))

;; $g_digest() -> i64 (export "g_digest"): FNV-1a 64 over whole words: the 63 words past the refusals, the 17 kept words, then, where
;; a start stands, the draws, the own sums and $F5 of the scene's molecules, and where a rate of the noise is over
;; 0.0 the baths' draws (referee `Mirror::g_digest`).
(func $g_digest (export "g_digest") (result i64)
  (local $h i64) (local $n i32)
  (local.set $h (call $g_eat (i64.const 0xcbf29ce484222325) (i32.add (global.get $GW5) (i32.const 8)) (i32.const 63)))
  ;; KEPT.md B5: the seventeen kept words
  (local.set $h (call $g_eat (local.get $h) (i32.add (global.get $GW5) (i32.const 512)) (i32.const 17)))
  (if (call $g_started)
    (then
      (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
      (local.set $h (call $g_eat (local.get $h) (global.get $g_DRAW) (i32.mul (local.get $n) (i32.const 6))))
      (local.set $h (call $g_eat (local.get $h) (global.get $g_OWN) (i32.shl (local.get $n) (i32.const 3))))
      (local.set $h (call $g_eat (local.get $h) (global.get $F5) (i32.mul (local.get $n) (i32.const 9))))
      (if (i32.or (f64.gt (f64.load offset=368 (global.get $GW5)) (f64.const 0.0))
            (f64.gt (f64.load offset=376 (global.get $GW5)) (f64.const 0.0)))
        (then
          (local.set $h (call $g_eat (local.get $h) (global.get $g_NOISE) (i32.mul (local.get $n) (i32.const 6))))))))
  (local.get $h))

;; $g_base() -> i32 (export "g_base"): the spread's one address, for a host that reads its regions.
(func $g_base (export "g_base") (result i32) (global.get $GW5))

;; $g_refusals() -> i32 (export "g_refusals"): the calls refused.
(func $g_refusals (export "g_refusals") (result i32) (i32.load offset=0 (global.get $GW5)))

;; $g_why() -> i32 (export "g_why"): the code of the last refusal, 0 before one.
(func $g_why (export "g_why") (result i32) (i32.load offset=4 (global.get $GW5)))
