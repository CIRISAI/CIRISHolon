;; =====================================================================================================
;; 95w_weak3.wat -- tier S3, the nucleus's weak side: one word of a nucleon turned.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A neutron is one up and two downs. The weak force turns the beat of one word and leaves its three colour places
;;   as they are. A down becomes an up, the three words still close, and the set is a proton. A whole charge leaves,
;;   and an electron and an antineutrino carry it. This fragment reads which words turn and with which hand, turns
;;   one, counts how strongly a nucleon answers, and sums how fast a neutron falls. A mirror nucleus turns the other
;;   way: a proton becomes a neutron, and a positron leaves where there is energy for one.
;;
;; WHY IT EXISTS.
;;   S3c builds a nucleus from closed sets of words and leaves its weak side out (briefs/NUCLEUS.md). This fragment
;;   adds it (briefs/WEAK.md). The hand of the turn is read on the walk beside a corner of the zone. It is not
;;   declared. Tests W1 to W11, gate3w.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "From far away, you only need a
;;   few facts about each one." Straight line steps 3 (charge comes in thirds, and thirds are never seen alone), 4
;;   (every particle has an antiparticle) and 6 (the sixteen words). Nothing here is drawn.
;;
;; LEAN.
;;   CornerHands.lean, `hand_is_the_beats`: the hand is plus at the corners with no π or three and minus at the other
;;   six; $w_corner reads the same signs with a kept reader. `hand_weak`: the weak force acts at the corners with one
;;   π or none; $w_act reads them. `written_once`: a state of hand minus is written as its antiparticle, and the
;;   sixteen states are the sixteen words, each once; $w_turn writes the half at the complementary corner back.
;;   Forced.lean, `forced_charge`: the beat bit alone moves a word's charge by 6 sixths.
;;
;; SPEC.    engine/kernel/briefs/WEAK.md, B1 to B8.
;; REFEREE. engine/crates/holon-kernel-ref/src/weak3.rs. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $WEAK 0x1E21040, 192 bytes, all 0 at the boot.
;;     i32 @0 read, @4 beat, @8 hand, @12 weak: the last corner read.
;;     i32 @16 w0, @20 w1, @24 w2: the set that stands. i32 @28 q6: its charge in sixths. i32 @32 gone6: the charge
;;     that left, in sixths. i32 @36 kind: 1 a proton, 0 a neutron, −1 neither.
;;     i32 @40 F, @44 G, @48 N: the tops of the two strengths and the state's norm. i32 @52 mu_p, @56 mu_n: the tops
;;     of the two moments, over 3N, in e/2m of a word.
;;     i32 @60 same: 1 where the quark's hand is the electron's, −1 where it is the other.
;;     i32 @64 a, @68 A, @72 B, @76 D: the three tops of how the two leave, and their one bottom.
;;     i32 @80 row: S3's row of the last mirror. i32 @84 way: −1 an electron leaves, 1 a positron, 0 capture alone.
;;     i32 @88 refusals, @92 why.
;;     f64 @96 q_mev: the energy, MeV. f64 @104 end: the most energy of the electron or the positron with its mass, in
;;     its mass. f64 @112 f: the sum over the ways to share it.
;;     f64 @120 rate (a second), @128 life (s), @136 ft (s). The rest, @144 to @191, stays 0.
;;   $STATE3W 0x1E21200, 512 bytes: scratch of w_strengths, two states of 64 i32; 0 before the call and 0 after it.
;;   Read but owned by S3: $NUC3 (count i32 @0, m_n f64 @8, u_mev f64 @16, rows of 32 bytes from @64: Z i32 @0, A i32
;;   @4, mass_u f64 @16, radius_fm f64 @24).
;;
;; CALLS.     95c_closed3.wat: $c_q6, $c_shut. Reads globals $WEAK, $STATE3W and $NUC3 (00_memory).
;; CALLED BY. no other fragment.
;; EXPORTS.   w_init, w_read, w_act, w_turn, w_set, w_strengths, w_hands, w_neutron, w_mirror, w_num, w_val,
;;            w_refusals, w_why, w_digest.
;; CERTIFIED. engine/kernel/S3W_RESULTS.md; pins3w.json, pins3w.sha256; gate3w.mjs, plants3w.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   B2 to B6 are whole numbers and have no order to keep. An f64 formula runs as the brief writes it: a bracket
;;   first, a square as x·x, then products and quotients from left to right. $w_f forms p as i·h and never as a
;;   running sum, and adds its terms from i = 1 up. Every corner that a call reads is laid at @0 to @12, the last one
;;   last. A refused call changes refusals and why and nothing else, so w_act lays back the corner that stood.
;;
;; CONSTANTS.
;;   $w_HOPS       the beat's fifteen hops in the walk's order, a hex digit a hop, the first hop the highest digit. A
;;                 digit is 4 times the hop's weight plus its axis. The three groups of five are the three frames.
;;   14, 13, 3     the proton's words, up 0, up 1, down 2; 14, 5, 3 the neutron's, up 0, down 1, down 2; 0 the
;;                 electron's (95c_closed3.wat).
;;   8, 15         a word's beat bit; its four bits, so w ^ 15 is the word's antiparticle at the complementary corner.
;;   2, −1         an up's charge and a down's, in thirds.
;;   $w_GF         Fermi's constant, GeV^−2. $w_ALPHA: light's coupling. $w_MEU: a u in masses of the electron.
;;   $w_HBAR       Planck's constant over 2π, MeV s. $w_HBARC: the same times light's speed, MeV fm.
;;   $w_PI, $w_LN2 π and the natural logarithm of 2.
;;   1.2, 5/3      an evenly charged ball: 6/5 of (Z − 1)·e²/R lies between its energies at Z and at Z − 1, and its
;;                 radius squared is 5/3 of the mean of its charge's distance squared.
;;   2000, 3       the steps of the sum over the momentum; a third of a step weighs it.
;;   1024, 12, 10  the exponential takes a 1,024th of its argument, twelve terms and ten squarings.
;;   −700          under it the exponential is 0.
;;   −999, −1, 0   what a refused call returns.
;;   0xcbf29ce484222325, 0x100000001b3   the FNV-1a 64 offset basis and prime.
;; =====================================================================================================

(global $w_HOPS  i64 (i64.const 0x45a54_56865_64946))
(global $w_GF    f64 (f64.const 1.1663788e-5))
(global $w_ALPHA f64 (f64.const 7.2973525693e-3))
(global $w_MEU   f64 (f64.const 1822.888486))
(global $w_HBAR  f64 (f64.const 6.582119569e-22))
(global $w_HBARC f64 (f64.const 197.3269804))
(global $w_PI    f64 (f64.const 3.141592653589793))
(global $w_LN2   f64 (f64.const 0.6931471805599453))

;; $w_refuse(code, ret) -> i32: count a refusal and keep its code (WEAK.md B8).
;;   code: 1 a word outside the sixteen, 2 a corner that is not weak, 3 a set or a place that is not there, 4 a row
;;   with no mirror here. ret: what the call returns.
;; Result: ret. Reads and writes refusals @88; writes why @92.
(func $w_refuse (param $code i32) (param $ret i32) (result i32)
  (i32.store offset=88 (global.get $WEAK)
    (i32.add (i32.load offset=88 (global.get $WEAK)) (i32.const 1)))  ;; refusals
  (i32.store offset=92 (global.get $WEAK) (local.get $code))  ;; why
  (local.get $ret))

;; $w_init() (export "w_init"): nothing is turned and nothing is read (WEAK.md B1). Writes $WEAK's 192 bytes, 0.
(func $w_init (export "w_init")
  (local $o i32)
  ;; 24 stores of eight bytes
  (block $done (loop $next
    (br_if $done (i32.ge_u (local.get $o) (i32.const 192)))
    (i64.store (i32.add (global.get $WEAK) (local.get $o)) (i64.const 0))
    (local.set $o (i32.add (local.get $o) (i32.const 8)))
    (br $next))))

;; ---------------------------------------------------------------------------------------------
;; B2: the read beside a corner

;; $w_mul(a, b) -> (i32, i32, i32, i32): the product a·b of two turns, each four whole numbers, the first alone and
;; the other three on the three axes (WEAK.md B2, the product of quaternions). It is the turn b and then the turn a.
;;   a0 to a3, b0 to b3: the two turns. Result: the product's four numbers. Reads and writes nothing.
(func $w_mul (param $a0 i32) (param $a1 i32) (param $a2 i32) (param $a3 i32)
             (param $b0 i32) (param $b1 i32) (param $b2 i32) (param $b3 i32) (result i32 i32 i32 i32)
  ;; a0 b0 − a1 b1 − a2 b2 − a3 b3
  (i32.sub
    (i32.sub
      (i32.sub (i32.mul (local.get $a0) (local.get $b0)) (i32.mul (local.get $a1) (local.get $b1)))
      (i32.mul (local.get $a2) (local.get $b2)))
    (i32.mul (local.get $a3) (local.get $b3)))
  ;; a0 b1 + a1 b0 + a2 b3 − a3 b2
  (i32.sub
    (i32.add
      (i32.add (i32.mul (local.get $a0) (local.get $b1)) (i32.mul (local.get $a1) (local.get $b0)))
      (i32.mul (local.get $a2) (local.get $b3)))
    (i32.mul (local.get $a3) (local.get $b2)))
  ;; a0 b2 − a1 b3 + a2 b0 + a3 b1
  (i32.add
    (i32.add
      (i32.sub (i32.mul (local.get $a0) (local.get $b2)) (i32.mul (local.get $a1) (local.get $b3)))
      (i32.mul (local.get $a2) (local.get $b0)))
    (i32.mul (local.get $a3) (local.get $b1)))
  ;; a0 b3 + a1 b2 − a2 b1 + a3 b0
  (i32.add
    (i32.sub
      (i32.add (i32.mul (local.get $a0) (local.get $b3)) (i32.mul (local.get $a1) (local.get $b2)))
      (i32.mul (local.get $a2) (local.get $b1)))
    (i32.mul (local.get $a3) (local.get $b0))))

;; $w_corner(w) -> i32: THE READ BESIDE A CORNER (WEAK.md B2). The walker's momentum is π along the axes whose places
;; the word fills and 0 along the others, so each of the beat's fifteen hops is a whole number of quarter turns. A
;; reader is kept over the beat and turned a little about colour's axis (1, 1, 1) after every hop. r is the sum of
;; those turns, each as the walker holds it. J is how fast the beat moves with the momentum. Half of J·r is the read.
;;   w: the word; its low three bits are the corner.
;; Result: read, 135 with no π, −45 with one, −1 with two, 3 with three. Writes read @0, beat @4, hand @8, weak @12.
;; Must not break: a hop's rate stands on the turn from before the hop; the reader takes the turn from after it.
(func $w_corner (param $w i32) (result i32)
  (local $s i32) (local $hop i32) (local $x i32) (local $m i32) (local $k i32) (local $c i32) (local $v i32)
  (local $x1 i32) (local $x2 i32) (local $x3 i32)
  (local $q0 i32) (local $q1 i32) (local $q2 i32) (local $q3 i32)
  (local $d0 i32) (local $d1 i32) (local $d2 i32) (local $d3 i32)
  (local $e0 i32) (local $e1 i32) (local $e2 i32) (local $e3 i32)
  (local $r1 i32) (local $r2 i32) (local $r3 i32) (local $read i32)
  ;; q is the turn so far, W of the brief, and starts at 1. d is the sum of the rates so far: over the hops passed,
  ;; the turn with that one hop H replaced by its rate H'. At the end its three axis parts are J, all three axes' hops
  ;; added at once
  (local.set $q0 (i32.const 1))
  ;; one pass takes one hop
  (block $done (loop $next
    (br_if $done (i32.ge_u (local.get $s) (i32.const 15)))
    ;; the hop's digit: its axis x in the low two bits, its weight m over them
    (local.set $hop
      (i32.and
        (i32.wrap_i64
          (i64.shr_u (global.get $w_HOPS)
            (i64.extend_i32_u (i32.sub (i32.const 56) (i32.shl (local.get $s) (i32.const 2))))))
        (i32.const 15)))
    (local.set $x (i32.and (local.get $hop) (i32.const 3)))
    (local.set $m (i32.shr_u (local.get $hop) (i32.const 2)))
    ;; k = m·n_x mod 4 quarter turns; c and v are their cosine and sine
    (local.set $k
      (i32.and
        (i32.mul (local.get $m) (i32.and (i32.shr_u (local.get $w) (local.get $x)) (i32.const 1)))
        (i32.const 3)))
    (local.set $c (i32.sub (i32.eq (local.get $k) (i32.const 0)) (i32.eq (local.get $k) (i32.const 2))))
    (local.set $v (i32.sub (i32.eq (local.get $k) (i32.const 1)) (i32.eq (local.get $k) (i32.const 3))))
    ;; 1 on the hop's own axis and 0 on the other two
    (local.set $x1 (i32.eq (local.get $x) (i32.const 0)))
    (local.set $x2 (i32.eq (local.get $x) (i32.const 1)))
    (local.set $x3 (i32.eq (local.get $x) (i32.const 2)))
    ;; the older rates go through this hop: H·d, H = (c, v on x)
    (call $w_mul
      (local.get $c) (i32.mul (local.get $v) (local.get $x1))
      (i32.mul (local.get $v) (local.get $x2)) (i32.mul (local.get $v) (local.get $x3))
      (local.get $d0) (local.get $d1) (local.get $d2) (local.get $d3))
    (local.set $d3) (local.set $d2) (local.set $d1) (local.set $d0)
    ;; and this hop's own rate joins them: H'·q, H' = m·(−v, c on x)
    (call $w_mul
      (i32.sub (i32.const 0) (i32.mul (local.get $m) (local.get $v)))
      (i32.mul (i32.mul (local.get $m) (local.get $c)) (local.get $x1))
      (i32.mul (i32.mul (local.get $m) (local.get $c)) (local.get $x2))
      (i32.mul (i32.mul (local.get $m) (local.get $c)) (local.get $x3))
      (local.get $q0) (local.get $q1) (local.get $q2) (local.get $q3))
    (local.set $e3) (local.set $e2) (local.set $e1) (local.set $e0)
    (local.set $d0 (i32.add (local.get $d0) (local.get $e0)))
    (local.set $d1 (i32.add (local.get $d1) (local.get $e1)))
    (local.set $d2 (i32.add (local.get $d2) (local.get $e2)))
    (local.set $d3 (i32.add (local.get $d3) (local.get $e3)))
    ;; the hop: q ← H·q
    (call $w_mul
      (local.get $c) (i32.mul (local.get $v) (local.get $x1))
      (i32.mul (local.get $v) (local.get $x2)) (i32.mul (local.get $v) (local.get $x3))
      (local.get $q0) (local.get $q1) (local.get $q2) (local.get $q3))
    (local.set $q3) (local.set $q2) (local.set $q1) (local.set $q0)
    ;; the reader, turned a little about colour's axis: r gains the axis parts of q*·(0, 1, 1, 1)·q
    (call $w_mul
      (i32.const 0) (i32.const 1) (i32.const 1) (i32.const 1)
      (local.get $q0) (local.get $q1) (local.get $q2) (local.get $q3))
    (local.set $e3) (local.set $e2) (local.set $e1) (local.set $e0)
    (call $w_mul
      (local.get $q0) (i32.sub (i32.const 0) (local.get $q1))
      (i32.sub (i32.const 0) (local.get $q2)) (i32.sub (i32.const 0) (local.get $q3))
      (local.get $e0) (local.get $e1) (local.get $e2) (local.get $e3))
    (local.set $e3) (local.set $e2) (local.set $e1) (drop)
    (local.set $r1 (i32.add (local.get $r1) (local.get $e1)))
    (local.set $r2 (i32.add (local.get $r2) (local.get $e2)))
    (local.set $r3 (i32.add (local.get $r3) (local.get $e3)))
    (local.set $s (i32.add (local.get $s) (i32.const 1)))
    (br $next)))
  ;; read = J·r/2; the half is whole
  (local.set $read
    (i32.div_s
      (i32.add
        (i32.add (i32.mul (local.get $d1) (local.get $r1)) (i32.mul (local.get $d2) (local.get $r2)))
        (i32.mul (local.get $d3) (local.get $r3)))
      (i32.const 2)))
  (i32.store offset=0 (global.get $WEAK) (local.get $read))  ;; read
  (i32.store offset=4 (global.get $WEAK) (local.get $q0))  ;; beat
  (i32.store offset=8 (global.get $WEAK)
    (select (i32.const 1) (i32.const -1) (i32.gt_s (local.get $read) (i32.const 0))))  ;; hand
  (i32.store offset=12 (global.get $WEAK)
    (i32.gt_s (i32.mul (local.get $read) (local.get $q0)) (i32.const 0)))  ;; weak
  (local.get $read))

;; $w_read(w) -> i32 (export "w_read"): the read beside one word's corner (WEAK.md B2, B8).
;;   w: the word. Result: read; −999 and a refusal of code 1 outside 0 to 15. Writes the corner @0 to @12.
(func $w_read (export "w_read") (param $w i32) (result i32)
  (if (i32.ge_u (local.get $w) (i32.const 16)) (then (return (call $w_refuse (i32.const 1) (i32.const -999)))))
  (call $w_corner (local.get $w)))

;; ---------------------------------------------------------------------------------------------
;; B3: the act

;; $w_act(w) -> i32: THE ACT. The weak force turns the beat bit of a word whose own corner is weak (WEAK.md B3).
;;   w: the word, 0 to 15. Result: w ^ 8, or −1 where the corner is not weak. Writes the corner @0 to @12.
(func $w_act (param $w i32) (result i32)
  (drop (call $w_corner (local.get $w)))
  (if (i32.eqz (i32.load offset=12 (global.get $WEAK))) (then (return (i32.const -1))))
  (i32.xor (local.get $w) (i32.const 8)))

;; $w_turn(w) -> i32: a word turned (WEAK.md B3). A particle has two halves. One stands at its word's own corner. The
;; other is written as its antiparticle and stands at the complementary corner. One of the two corners is weak. The
;; half there turns, and what it becomes is written back.
;;   w: the word, 0 to 15. Result: the turned word, 0 to 15. Writes the corner of the half that turns, @0 to @12.
(func $w_turn (param $w i32) (result i32)
  (local $t i32)
  (local.set $t (call $w_act (local.get $w)))
  (if (i32.ge_s (local.get $t) (i32.const 0)) (then (return (local.get $t))))
  (i32.xor (call $w_act (i32.xor (local.get $w) (i32.const 15))) (i32.const 15)))

;; $w_act_call(w) -> i32 (export "w_act"): the act on one word (WEAK.md B8).
;;   w: the word. Result: the turned word; −1 and a refusal, of code 1 outside 0 to 15, of code 2 where the word's own
;;   corner is not weak. Writes the corner @0 to @12.
;; Must not break: a refused call lays back the corner that stood, so refusals and why alone move.
(func $w_act_call (export "w_act") (param $w i32) (result i32)
  (local $t i32) (local $two i64) (local $four i64)
  (if (i32.ge_u (local.get $w) (i32.const 16)) (then (return (call $w_refuse (i32.const 1) (i32.const -1)))))
  (local.set $two (i64.load offset=0 (global.get $WEAK)))
  (local.set $four (i64.load offset=8 (global.get $WEAK)))
  (local.set $t (call $w_act (local.get $w)))
  (if (i32.lt_s (local.get $t) (i32.const 0))
    (then
      (i64.store offset=0 (global.get $WEAK) (local.get $two))  ;; read, beat
      (i64.store offset=8 (global.get $WEAK) (local.get $four))  ;; hand, weak
      (return (call $w_refuse (i32.const 2) (i32.const -1)))))
  (local.get $t))

;; $w_turn_call(w) -> i32 (export "w_turn"): one word turned (WEAK.md B8).
;;   w: the word. Result: the turned word; −1 and a refusal of code 1 outside 0 to 15. Writes the corner @0 to @12.
(func $w_turn_call (export "w_turn") (param $w i32) (result i32)
  (if (i32.ge_u (local.get $w) (i32.const 16)) (then (return (call $w_refuse (i32.const 1) (i32.const -1)))))
  (call $w_turn (local.get $w)))

;; ---------------------------------------------------------------------------------------------
;; B4: the set

;; $w_charge() -> i32: six times the charge of the set that stands (WEAK.md B4). Reads w0 @16, w1 @20, w2 @24.
(func $w_charge (result i32)
  (i32.add
    (i32.add
      (call $c_q6 (i32.load offset=16 (global.get $WEAK)))
      (call $c_q6 (i32.load offset=20 (global.get $WEAK))))
    (call $c_q6 (i32.load offset=24 (global.get $WEAK)))))

;; $w_set(z, i) -> i32 (export "w_set"): ONE WORD OF A NUCLEON TURNED (WEAK.md B4, B8).
;;   z: 1 the proton, 0 the neutron. i: which of its three words, 0 to 2.
;; Result: 1 where the turned set is a nucleon, 0 where it is none; −1 and a refusal of code 3 for another z or i.
;; Writes the corner @0 to @12, the set @16 to @24, q6 @28, gone6 @32, kind @36.
;; Must not break: the turned set closes. The turn leaves the places alone, so an open set is a broken kernel and
;; executes unreachable.
(func $w_set (export "w_set") (param $z i32) (param $i i32) (result i32)
  (local $p i32) (local $before i32) (local $beats i32)
  (if (i32.or (i32.gt_u (local.get $z) (i32.const 1)) (i32.gt_u (local.get $i) (i32.const 2)))
    (then (return (call $w_refuse (i32.const 3) (i32.const -1)))))
  ;; the nucleon as S3c lays it: the two differ in their second word alone, up 1 or down 1
  (i32.store offset=16 (global.get $WEAK) (i32.const 14))  ;; w0
  (i32.store offset=20 (global.get $WEAK) (select (i32.const 13) (i32.const 5) (local.get $z)))  ;; w1
  (i32.store offset=24 (global.get $WEAK) (i32.const 3))  ;; w2
  (local.set $before (call $w_charge))
  ;; the one word, turned
  (local.set $p (i32.add (global.get $WEAK) (i32.shl (local.get $i) (i32.const 2))))
  (i32.store offset=16 (local.get $p) (call $w_turn (i32.load offset=16 (local.get $p))))
  (if (i32.eqz
        (call $c_shut
          (i32.load offset=16 (global.get $WEAK))
          (i32.load offset=20 (global.get $WEAK))
          (i32.load offset=24 (global.get $WEAK))))
    (then (unreachable)))
  (i32.store offset=28 (global.get $WEAK) (call $w_charge))  ;; q6
  (i32.store offset=32 (global.get $WEAK)
    (i32.sub (local.get $before) (i32.load offset=28 (global.get $WEAK))))  ;; gone6
  ;; the ups in the set: two are a proton's, one is a neutron's
  (local.set $beats
    (i32.add
      (i32.add
        (i32.shr_u (i32.load offset=16 (global.get $WEAK)) (i32.const 3))
        (i32.shr_u (i32.load offset=20 (global.get $WEAK)) (i32.const 3)))
      (i32.shr_u (i32.load offset=24 (global.get $WEAK)) (i32.const 3))))
  (i32.store offset=36 (global.get $WEAK)
    (select (i32.const 1)
      (select (i32.const 0) (i32.const -1) (i32.eq (local.get $beats) (i32.const 1)))
      (i32.eq (local.get $beats) (i32.const 2))))  ;; kind
  (i32.ne (i32.load offset=36 (global.get $WEAK)) (i32.const -1)))

;; ---------------------------------------------------------------------------------------------
;; B5: the strengths

;; $w_nucleon(x, at): lay the state of a nucleon of spin up whose odd word is of kind x (WEAK.md B5). The three words
;; share one place state and their colours are the odd state of three, so kind and spin together are even. Two words
;; are an up and a down, odd under exchange in kind and odd in spin. The odd word stands apart with its spin up. It
;; takes each of the three places in turn, and the three states add.
;;   x: 0 an up, the proton; 1 a down, the neutron. at: where the 64 whole numbers go, 0 before the call.
;; A word's state is 2·kind + spin, kind 0 an up and 1 a down, spin 0 up and 1 down. The word at place t holds the
;; bits 2t and 2t + 1 of a term's number, and the term's whole number stands at 4 times it. Nine terms are not 0.
;; Writes 256 bytes from at.
(func $w_nucleon (param $x i32) (param $at i32)
  (local $t i32) (local $a i32) (local $b i32) (local $u i32) (local $v i32) (local $o i32)
  ;; one pass puts the odd word at place t and the other two, in order, at a and b
  (loop $place
    (local.set $a (select (i32.const 1) (i32.const 0) (i32.eq (local.get $t) (i32.const 0))))
    (local.set $b (select (i32.const 1) (i32.const 2) (i32.eq (local.get $t) (i32.const 2))))
    ;; the kinds: (up, down) with 1, then (down, up) with −1
    (local.set $u (i32.const 0))
    (loop $kinds
      ;; the spins: (up, down) with 1, then (down, up) with −1
      (local.set $v (i32.const 0))
      (loop $spins
        (local.set $o
          (i32.or
            (i32.or
              (i32.shl
                (i32.add (i32.mul (i32.const 2) (local.get $u)) (local.get $v))
                (i32.mul (i32.const 2) (local.get $a)))
              (i32.shl
                (i32.add
                  (i32.mul (i32.const 2) (i32.sub (i32.const 1) (local.get $u)))
                  (i32.sub (i32.const 1) (local.get $v)))
                (i32.mul (i32.const 2) (local.get $b))))
            (i32.shl (i32.mul (i32.const 2) (local.get $x)) (i32.mul (i32.const 2) (local.get $t)))))
        (local.set $o (i32.add (local.get $at) (i32.shl (local.get $o) (i32.const 2))))
        (i32.store (local.get $o)
          (i32.add
            (i32.load (local.get $o))
            (i32.mul
              (select (i32.const -1) (i32.const 1) (local.get $u))
              (select (i32.const -1) (i32.const 1) (local.get $v)))))
        (br_if $spins (i32.lt_u (local.tee $v (i32.add (local.get $v) (i32.const 1))) (i32.const 2))))
      (br_if $kinds (i32.lt_u (local.tee $u (i32.add (local.get $u) (i32.const 1))) (i32.const 2))))
    (br_if $place (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 1))) (i32.const 3)))))

;; $w_strengths() -> i32 (export "w_strengths"): HOW STRONGLY A NUCLEON ANSWERS (WEAK.md B5). F is the proton laid on
;; the neutron after each down in turn is made an up. G is the same with 1 for a word of spin up and −1 for one of
;; spin down. N is the proton laid on itself. The moments sum a word's charge, 2 for an up and −1 for a down, times
;; its spin's sign, over the words of each state.
;; Result: 1. Writes F @40, G @44, N @48, mu_p @52, mu_n @56: 18, 30, 18, 54, −36. Its scratch $STATE3W is 0 again.
(func $w_strengths (export "w_strengths") (result i32)
  (local $i i32) (local $q i32) (local $p i32) (local $n i32) (local $down i32) (local $spin i32) (local $e i32)
  (local $to i32) (local $F i32) (local $G i32) (local $N i32) (local $mp i32) (local $mn i32)
  (call $w_nucleon (i32.const 0) (global.get $STATE3W))
  (call $w_nucleon (i32.const 1) (i32.add (global.get $STATE3W) (i32.const 256)))
  ;; one pass takes one term, p its whole number in the proton and n in the neutron
  (loop $term
    (local.set $p (i32.load (i32.add (global.get $STATE3W) (i32.shl (local.get $i) (i32.const 2)))))
    (local.set $n (i32.load offset=256 (i32.add (global.get $STATE3W) (i32.shl (local.get $i) (i32.const 2)))))
    (local.set $N (i32.add (local.get $N) (i32.mul (local.get $p) (local.get $p))))
    ;; one pass takes one of its three words, whose bits start at q
    (local.set $q (i32.const 0))
    (loop $word
      (local.set $down (i32.and (i32.shr_u (local.get $i) (i32.add (local.get $q) (i32.const 1))) (i32.const 1)))
      (local.set $spin
        (select (i32.const -1) (i32.const 1) (i32.and (i32.shr_u (local.get $i) (local.get $q)) (i32.const 1))))
      (local.set $e (select (i32.const -1) (i32.const 2) (local.get $down)))
      (local.set $mp
        (i32.add (local.get $mp)
          (i32.mul (i32.mul (local.get $p) (local.get $p)) (i32.mul (local.get $e) (local.get $spin)))))
      (local.set $mn
        (i32.add (local.get $mn)
          (i32.mul (i32.mul (local.get $n) (local.get $n)) (i32.mul (local.get $e) (local.get $spin)))))
      ;; a down made an up: the term with that word's kind bit cleared, as the proton holds it
      (if (local.get $down)
        (then
          (local.set $to
            (i32.mul (local.get $n)
              (i32.load
                (i32.add (global.get $STATE3W)
                  (i32.shl
                    (i32.xor (local.get $i) (i32.shl (i32.const 2) (local.get $q)))
                    (i32.const 2))))))
          (local.set $F (i32.add (local.get $F) (local.get $to)))
          (local.set $G (i32.add (local.get $G) (i32.mul (local.get $to) (local.get $spin))))))
      (br_if $word (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 2))) (i32.const 6))))
    (br_if $term (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 64))))
  (i32.store offset=40 (global.get $WEAK) (local.get $F))  ;; F
  (i32.store offset=44 (global.get $WEAK) (local.get $G))  ;; G
  (i32.store offset=48 (global.get $WEAK) (local.get $N))  ;; N
  (i32.store offset=52 (global.get $WEAK) (local.get $mp))  ;; mu_p
  (i32.store offset=56 (global.get $WEAK) (local.get $mn))  ;; mu_n
  ;; the scratch is 0 again: 64 stores of eight bytes
  (local.set $i (i32.const 0))
  (loop $clear
    (i64.store (i32.add (global.get $STATE3W) (local.get $i)) (i64.const 0))
    (br_if $clear (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 512))))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; B6: the hands

;; $w_h(w) -> i32: the hand of the half of a word that turns (WEAK.md B6, h). Where the word's own corner is weak it
;; is that corner's. Else the half stands at the complementary corner as its antiparticle, and its hand is the
;; opposite of that corner's.
;;   w: the word, 0 to 15. Result: 1 or −1. Writes the corner of the half that turns, @0 to @12.
(func $w_h (param $w i32) (result i32)
  (drop (call $w_corner (local.get $w)))
  (if (i32.load offset=12 (global.get $WEAK)) (then (return (i32.load offset=8 (global.get $WEAK)))))
  (drop (call $w_corner (i32.xor (local.get $w) (i32.const 15))))
  (i32.sub (i32.const 0) (i32.load offset=8 (global.get $WEAK))))

;; $w_hands() -> i32 (export "w_hands"): HOW THE ELECTRON AND THE ANTINEUTRINO LEAVE (WEAK.md B6). same is the
;; quark's hand, word 14, times the electron's, word 0, and λ = −same·G/F. f = F/6 and g = −same·G/6 are whole. The
;; electron with the antineutrino is a/D, the electron with the neutron's spin A/D, the antineutrino with it B/D.
;; Result: 1. Runs w_strengths first. Writes same @60, a @64, A @68, B @72, D @76: 1, −16, −20, 80, 84.
;; Must not break: word 14 is read before word 0, so the electron's corner is the last one read.
(func $w_hands (export "w_hands") (result i32)
  (local $same i32) (local $f i32) (local $g i32)
  (drop (call $w_strengths))
  (local.set $same (i32.mul (call $w_h (i32.const 14)) (call $w_h (i32.const 0))))
  (i32.store offset=60 (global.get $WEAK) (local.get $same))  ;; same
  (local.set $f (i32.div_s (i32.load offset=40 (global.get $WEAK)) (i32.const 6)))
  (local.set $g
    (i32.div_s
      (i32.mul (i32.sub (i32.const 0) (local.get $same)) (i32.load offset=44 (global.get $WEAK)))
      (i32.const 6)))
  ;; a = f² − g²
  (i32.store offset=64 (global.get $WEAK)
    (i32.sub (i32.mul (local.get $f) (local.get $f)) (i32.mul (local.get $g) (local.get $g))))  ;; a
  ;; A = −2g(g + f)
  (i32.store offset=68 (global.get $WEAK)
    (i32.mul (i32.mul (i32.const -2) (local.get $g)) (i32.add (local.get $g) (local.get $f))))  ;; A
  ;; B = 2g(g − f)
  (i32.store offset=72 (global.get $WEAK)
    (i32.mul (i32.mul (i32.const 2) (local.get $g)) (i32.sub (local.get $g) (local.get $f))))  ;; B
  ;; D = f² + 3g²
  (i32.store offset=76 (global.get $WEAK)
    (i32.add
      (i32.mul (local.get $f) (local.get $f))
      (i32.mul (i32.const 3) (i32.mul (local.get $g) (local.get $g)))))  ;; D
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; B7: the energies and the rate

;; $w_me() -> f64: the electron's mass in MeV, u_mev/1822.888486 (WEAK.md B7). Reads $NUC3.
(func $w_me (result f64)
  (f64.div (f64.load offset=16 (global.get $NUC3)) (global.get $w_MEU)))

;; $w_gap() -> f64: the neutron less hydrogen-1 in MeV, (m_n − m_H)·u_mev (WEAK.md B7). Hydrogen-1 is S3's row 0, and
;; its mass_u stands @80. Reads $NUC3.
(func $w_gap (result f64)
  (f64.mul
    (f64.sub (f64.load offset=8 (global.get $NUC3)) (f64.load offset=80 (global.get $NUC3)))
    (f64.load offset=16 (global.get $NUC3))))

;; $w_exp(y) -> f64: e^y for y at 0 or under it (WEAK.md B7).
;;   y: the exponent. Under −700 the result is 0.
;; With t = y/1024 the series of e^t to t^12/12! is nested from its last term, s ← 1 + t·s/k for k from 12 down to 1.
;; Ten squarings take e^t to e^y. Reads and writes nothing.
;; Must not break: t·s first and then the quotient by k; s starts at 1.
(func $w_exp (param $y f64) (result f64)
  (local $t f64) (local $k f64) (local $s f64) (local $n i32)
  (if (f64.lt (local.get $y) (f64.const -700.0)) (then (return (f64.const 0.0))))
  (local.set $t (f64.div (local.get $y) (f64.const 1024.0)))
  (local.set $s (f64.const 1.0))
  (local.set $k (f64.const 12.0))
  ;; one pass takes one term, the last term first
  (loop $term
    (local.set $s
      (f64.add (f64.const 1.0) (f64.div (f64.mul (local.get $t) (local.get $s)) (local.get $k))))
    (br_if $term (f64.ge (local.tee $k (f64.sub (local.get $k) (f64.const 1.0))) (f64.const 1.0))))
  ;; ten squarings, 2^10 = 1024
  (loop $square
    (local.set $s (f64.mul (local.get $s) (local.get $s)))
    (br_if $square (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (i32.const 10))))
  (local.get $s))

;; $w_f(z, way) -> f64: f, THE SUM OVER THE WAYS TO SHARE THE ENERGY (WEAK.md B7). The electron or the positron takes
;; the momentum p, in its mass, and the neutrino takes the rest. Light's pull on the charged one weighs each way.
;;   z: the charge of the nucleus that is left. way: −1 an electron, which it draws in; 1 a positron, which it drives
;;   off. Reads end @104; it is over 1.
;; P = √(end² − 1) and h = P/2000. The sum runs over i = 1 to 1,999, 4 at an odd i and 2 at an even one, times
;; p²·(end − E)²·x/(1 − e^(−x)), with p = i·h, E = √(1 + p²) and x = −way·2παZE/p. The two ends are 0. A positron's x
;; is under 0, and its factor is written −x·e^x/(1 − e^x), so that $w_exp takes no y over 0. Writes nothing.
;; Must not break: each product and quotient from left to right, light's factor too; the sum times h/3.
(func $w_f (param $z i32) (param $way i32) (result f64)
  (local $end f64) (local $h f64) (local $i i32) (local $p f64) (local $e f64) (local $d f64) (local $x f64)
  (local $y f64) (local $t f64) (local $sum f64)
  (local.set $end (f64.load offset=104 (global.get $WEAK)))
  (local.set $h
    (f64.div
      (f64.sqrt (f64.sub (f64.mul (local.get $end) (local.get $end)) (f64.const 1.0)))
      (f64.const 2000.0)))
  (local.set $i (i32.const 1))
  ;; one pass takes one momentum
  (loop $step
    (local.set $p (f64.mul (f64.convert_i32_s (local.get $i)) (local.get $h)))
    (local.set $e (f64.sqrt (f64.add (f64.const 1.0) (f64.mul (local.get $p) (local.get $p)))))
    (local.set $d (f64.sub (local.get $end) (local.get $e)))  ;; what the neutrino takes
    ;; x = −way·2παZE/p
    (local.set $x
      (f64.div
        (f64.mul
          (f64.mul
            (f64.mul
              (f64.mul
                (f64.mul (f64.convert_i32_s (i32.sub (i32.const 0) (local.get $way))) (f64.const 2.0))
                (global.get $w_PI))
              (global.get $w_ALPHA))
            (f64.convert_i32_s (local.get $z)))
          (local.get $e))
        (local.get $p)))
    ;; the weight, times p², times (end − E)²
    (local.set $t
      (f64.mul
        (f64.mul
          (select (f64.const 4.0) (f64.const 2.0) (i32.and (local.get $i) (i32.const 1)))
          (f64.mul (local.get $p) (local.get $p)))
        (f64.mul (local.get $d) (local.get $d))))
    (if (f64.lt (local.get $x) (f64.const 0.0))
      (then
        ;; a positron: times −x, times e^x, over 1 − e^x
        (local.set $y (call $w_exp (local.get $x)))
        (local.set $t
          (f64.div
            (f64.mul (f64.mul (local.get $t) (f64.neg (local.get $x))) (local.get $y))
            (f64.sub (f64.const 1.0) (local.get $y)))))
      (else
        ;; an electron: times x, over 1 − e^(−x)
        (local.set $y (call $w_exp (f64.neg (local.get $x))))
        (local.set $t
          (f64.div
            (f64.mul (local.get $t) (local.get $x))
            (f64.sub (f64.const 1.0) (local.get $y))))))
    (local.set $sum (f64.add (local.get $sum) (local.get $t)))
    (br_if $step (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 2000))))
  (f64.mul (local.get $sum) (f64.div (local.get $h) (f64.const 3.0))))

;; $w_rate(z, way) -> f64: how often a second a turn of strength one happens (WEAK.md B7).
;;   z, way: as $w_f, which it runs. Result: the rate before the nucleon's own strengths.
;; With g = G_F·(m_e/1000)², m_e/1000 being the electron's mass in GeV, the rate is g²·m_e/(2π³ħ)·f.
;; Reads end @104 and $NUC3. Writes way @84, f @112.
(func $w_rate (param $z i32) (param $way i32) (result f64)
  (local $m f64) (local $gev f64) (local $g f64)
  (local.set $m (call $w_me))
  (local.set $gev (f64.div (local.get $m) (f64.const 1000.0)))
  (local.set $g (f64.mul (global.get $w_GF) (f64.mul (local.get $gev) (local.get $gev))))
  (i32.store offset=84 (global.get $WEAK) (local.get $way))  ;; way
  (f64.store offset=112 (global.get $WEAK) (call $w_f (local.get $z) (local.get $way)))  ;; f
  (f64.mul
    (f64.div
      (f64.mul (f64.mul (local.get $g) (local.get $g)) (local.get $m))
      (f64.mul
        (f64.mul
          (f64.const 2.0)
          (f64.mul (f64.mul (global.get $w_PI) (global.get $w_PI)) (global.get $w_PI)))
        (global.get $w_HBAR)))
    (f64.load offset=112 (global.get $WEAK))))

;; $w_neutron() -> i32 (export "w_neutron"): THE NEUTRON FALLS (WEAK.md B7). Its energy is the neutron less
;; hydrogen-1. An electron leaves, so end = q_mev/m_e + 1, and the proton that is left has the charge 1. The rate is
;; $w_rate's times (F² + 3G²)/N², whole numbers over whole numbers. life = 1/rate, and ft = ln 2·life·f.
;; Result: 1. Runs w_hands first, and w_strengths in it. Writes all that they write, way @84, q_mev @96, end @104,
;; f @112, rate @120, life @128, ft @136. It leaves row as it stands.
;; Must not break: the quotient by N² first and then the product with the rate; life from the rate that is laid.
(func $w_neutron (export "w_neutron") (result i32)
  (local $F i32) (local $G i32) (local $N i32) (local $rate f64) (local $life f64)
  (drop (call $w_hands))
  (local.set $F (i32.load offset=40 (global.get $WEAK)))
  (local.set $G (i32.load offset=44 (global.get $WEAK)))
  (local.set $N (i32.load offset=48 (global.get $WEAK)))
  (f64.store offset=96 (global.get $WEAK) (call $w_gap))  ;; q_mev
  (f64.store offset=104 (global.get $WEAK)
    (f64.add (f64.div (f64.load offset=96 (global.get $WEAK)) (call $w_me)) (f64.const 1.0)))  ;; end
  (local.set $rate
    (f64.mul
      (call $w_rate (i32.const 1) (i32.const -1))
      (f64.div
        (f64.convert_i32_s
          (i32.add
            (i32.mul (local.get $F) (local.get $F))
            (i32.mul (i32.const 3) (i32.mul (local.get $G) (local.get $G)))))
        (f64.convert_i32_s (i32.mul (local.get $N) (local.get $N))))))
  (local.set $life (f64.div (f64.const 1.0) (local.get $rate)))
  (f64.store offset=120 (global.get $WEAK) (local.get $rate))  ;; rate
  (f64.store offset=128 (global.get $WEAK) (local.get $life))  ;; life
  (f64.store offset=136 (global.get $WEAK)
    (f64.mul (f64.mul (global.get $w_LN2) (local.get $life)) (f64.load offset=112 (global.get $WEAK))))  ;; ft
  (i32.const 1))

;; $w_mirror(row) -> i32 (export "w_mirror"): A MIRROR NUCLEUS FALLS TO A ROW OF S3'S TABLE (WEAK.md B7). The row has
;; one neutron more than protons, A = 2Z + 1, and more than one proton. Its mirror has the two counts exchanged, so
;; its charge is Z' = Z + 1. The two differ in one word's kind and in their charge's own energy, that of an evenly
;; charged ball: q_mev = 1.2·(Z' − 1)·e²/R − (m_n − m_H)·u_mev, with e² = α·ħc and R = √(5/3)·radius_fm.
;;   row: S3's row, 0 to 9. Result: 1; 0 and a refusal of code 4 for a row that has no mirror here.
;; A positron leaves where q_mev is over 2·m_e: way 1, end = q_mev/m_e − 1, and f by $w_f(Z' − 1, 1). Else capture
;; alone is left: way 0, end 0, f 0. rate, life and ft are 0, because they want the nucleus's spin.
;; Reads $NUC3. Writes row @80, way @84 and the six f64 @96 to @136.
;; Must not break: e² is one number, α·ħc, before it joins the product; the two energies are formed apart.
(func $w_mirror (export "w_mirror") (param $row i32) (result i32)
  (local $p i32) (local $z i32) (local $zm i32) (local $m f64) (local $q f64)
  (if (i32.ge_u (local.get $row) (i32.load offset=0 (global.get $NUC3)))
    (then (return (call $w_refuse (i32.const 4) (i32.const 0)))))
  (local.set $p (i32.add (i32.add (global.get $NUC3) (i32.const 64)) (i32.shl (local.get $row) (i32.const 5))))
  (local.set $z (i32.load offset=0 (local.get $p)))
  (if (i32.or
        (i32.ne (i32.load offset=4 (local.get $p)) (i32.add (i32.mul (i32.const 2) (local.get $z)) (i32.const 1)))
        (i32.le_s (local.get $z) (i32.const 1)))
    (then (return (call $w_refuse (i32.const 4) (i32.const 0)))))
  (local.set $zm (i32.add (local.get $z) (i32.const 1)))  ;; Z'
  (local.set $m (call $w_me))
  (local.set $q
    (f64.sub
      (f64.div
        (f64.mul
          (f64.mul (f64.const 1.2) (f64.convert_i32_s (i32.sub (local.get $zm) (i32.const 1))))
          (f64.mul (global.get $w_ALPHA) (global.get $w_HBARC)))
        (f64.mul (f64.sqrt (f64.div (f64.const 5.0) (f64.const 3.0))) (f64.load offset=24 (local.get $p))))
      (call $w_gap)))
  (i32.store offset=80 (global.get $WEAK) (local.get $row))  ;; row
  (i32.store offset=84 (global.get $WEAK) (i32.const 0))  ;; way
  (f64.store offset=96 (global.get $WEAK) (local.get $q))  ;; q_mev
  (f64.store offset=104 (global.get $WEAK) (f64.const 0.0))  ;; end
  (f64.store offset=112 (global.get $WEAK) (f64.const 0.0))  ;; f
  (f64.store offset=120 (global.get $WEAK) (f64.const 0.0))  ;; rate
  (f64.store offset=128 (global.get $WEAK) (f64.const 0.0))  ;; life
  (f64.store offset=136 (global.get $WEAK) (f64.const 0.0))  ;; ft
  (if (f64.le (local.get $q) (f64.mul (f64.const 2.0) (local.get $m))) (then (return (i32.const 1))))
  (i32.store offset=84 (global.get $WEAK) (i32.const 1))  ;; way
  (f64.store offset=104 (global.get $WEAK)
    (f64.sub (f64.div (local.get $q) (local.get $m)) (f64.const 1.0)))  ;; end
  (f64.store offset=112 (global.get $WEAK)
    (call $w_f (i32.sub (local.get $zm) (i32.const 1)) (i32.const 1)))  ;; f
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; B8: the readings

;; The readings change nothing and refuse nothing.
;; $w_num(i) -> i32 (export "w_num"): the i32 at 4i of $WEAK, i from 0 to 23; 0 outside them.
(func $w_num (export "w_num") (param $i i32) (result i32)
  (if (i32.ge_u (local.get $i) (i32.const 24)) (then (return (i32.const 0))))
  (i32.load (i32.add (global.get $WEAK) (i32.shl (local.get $i) (i32.const 2)))))

;; $w_val(i) -> f64 (export "w_val"): the f64 at 96 + 8i of $WEAK, i from 0 to 5; 0 outside them.
(func $w_val (export "w_val") (param $i i32) (result f64)
  (if (i32.ge_u (local.get $i) (i32.const 6)) (then (return (f64.const 0.0))))
  (f64.load offset=96 (i32.add (global.get $WEAK) (i32.shl (local.get $i) (i32.const 3)))))

;; $w_refusals() -> i32 (export "w_refusals"): the refused calls since w_init. $w_why() -> i32 (export "w_why"): the
;; code of the last one, 0 for none.
(func $w_refusals (export "w_refusals") (result i32) (i32.load offset=88 (global.get $WEAK)))
(func $w_why (export "w_why") (result i32) (i32.load offset=92 (global.get $WEAK)))

;; $w_digest() -> i64 (export "w_digest"): FNV-1a 64 of $WEAK's 192 bytes, low address first.
(func $w_digest (export "w_digest") (result i64)
  (local $h i64) (local $o i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  ;; one pass takes one byte
  (block $done (loop $next
    (br_if $done (i32.ge_u (local.get $o) (i32.const 192)))
    (local.set $h
      (i64.mul
        (i64.xor (local.get $h) (i64.load8_u (i32.add (global.get $WEAK) (local.get $o))))
        (i64.const 0x100000001b3)))
    (local.set $o (i32.add (local.get $o) (i32.const 1)))
    (br $next)))
  (local.get $h))
