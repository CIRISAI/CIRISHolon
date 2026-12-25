;; =====================================================================================================
;; 95c_closed3.wat -- tier S3, the nucleus from closed sets of words.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The walk has sixteen words. A quark's word has two of its three colour places filled, and its colour is the
;;   empty one. Three quarks close when their three colours are three. Two ups and a down close to a proton, one
;;   up and two downs to a neutron. A nucleus is protons and neutrons side by side: its charge is the sum of its
;;   words' charges, and it weighs as many protons as it holds threes of words.
;;
;; WHY IT EXISTS.
;;   It is the first step up from the hadron (briefs/NUCLEUS.md, the research lead's word of 2026-12-25). S3 holds
;;   a nucleus's charge and mass as declared numbers; here they are formed. The molecule's law takes its masses
;;   from $c_count (briefs/LAW.md, B4). Tests C1 to C8, gate3c.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "From far away, you only need a
;;   few facts about each one." Straight line steps 3 (charge comes in thirds, and thirds are never seen alone), 6
;;   (the sixteen words) and 11 (a closed set's mass is its count of words). Nothing here is drawn.
;;
;; LEAN.
;;   Forced.lean, `forced_charge`: six times a word's charge is 6 b + 2 |n| - 6; $c_q6 computes it.
;;   Forced.lean, `up`, `down`, `squared_charge`: the proton is up 0, up 1, down 2 and the neutron up 0, down 1,
;;   down 2; $c_sum lays them. WordCost.lean, `count_when_no_share`: a set's mass over another's is the ratio of
;;   their counts of words; $c_count takes it over the proton's three.
;;
;; SPEC.    engine/kernel/briefs/NUCLEUS.md, B1 to B5.
;; REFEREE. engine/crates/holon-kernel-ref/src/closed3.rs, `Closed3`: `init`, `word`, `close`, `nucleus`, `mass`,
;;          `row_index`, `digest`, and `count`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $SET3 0x1E21000, 64 bytes, all 0 at the boot: q6 i32 @0 (the charge in sixths), words i32 @4, leptons i32 @8
;;   (the electrons that close the charge), row1 i32 @12 (S3's row plus 1, 0 for none), refusals i32 @16, why i32
;;   @20, over f64 @32 (the declared mass less the count, u), over_mev f64 @40 (the same in MeV); the rest 0.
;;   Read but owned by S3: $NUC3 (count i32 @0, u_mev f64 @16, rows of 32 bytes from @64: Z i32 @0, A i32 @4,
;;   mass_u f64 @16).
;;
;; CALLS.     nothing outside this fragment. Reads globals $SET3 and $NUC3 (00_memory).
;; CALLED BY. 9k_law5.wat of the law's module ($c_count).
;; EXPORTS.   c_init, c_word, c_close, c_nucleus, c_charge6, c_words, c_mass, c_leptons, c_row, c_over, c_over_mev,
;;            c_refusals, c_why, c_digest.
;; CERTIFIED. engine/kernel/S3C_RESULTS.md; pins3c.json, pins3c.sha256; gate3c.mjs, plants3c.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   over = mass_u - f64(words / 3), the quotient taken in i32; over_mev = over * u_mev. The row is found by the
;;   charge and the count that were formed. A refused call changes refusals and why and nothing else.
;;
;; CONSTANTS.
;;   14, 13, 3   the proton's words: up of colour 0, up of colour 1, down of colour 2 (bits 0 to 2 the places, bit
;;               3 the beat); 14, 5, 3 the neutron's: up 0, down 1, down 2. 0 the electron's word.
;;   6, 2, -6    the closed form's whole numbers, in sixths of a charge.
;;   512         the most nucleons a call builds.
;;   -99         c_word's result outside the sixteen, whose charges lie from -6 to 6.
;;   0xcbf29ce484222325, 0x100000001b3   the FNV-1a 64 offset basis and prime.
;; =====================================================================================================

;; $c_refuse(code, ret) -> i32: count a refusal and keep its code (NUCLEUS.md B5; referee `Closed3::refuse`).
;;   code: 1 a word outside the sixteen, 2 an open set, 3 a nucleus out of range. ret: what the call returns.
;; Result: ret. Reads and writes refusals @16; writes why @20.
(func $c_refuse (param $code i32) (param $ret i32) (result i32)
  (i32.store offset=16 (global.get $SET3) (i32.add (i32.load offset=16 (global.get $SET3)) (i32.const 1)))  ;; refusals
  (i32.store offset=20 (global.get $SET3) (local.get $code))  ;; why
  (local.get $ret))

;; $c_q6(w) -> i32: six times a word's charge, ((6 (w >> 3)) + (2 popcnt(w & 7))) - 6 (NUCLEUS.md B2; referee
;; `Word::charge6`).
;;   w: the word, 0 to 15. Result: -6 to 6. Reads and writes nothing.
(func $c_q6 (param $w i32) (result i32)
  (i32.sub
    (i32.add
      (i32.mul (i32.const 6) (i32.shr_u (local.get $w) (i32.const 3)))
      (i32.mul (i32.const 2) (i32.popcnt (i32.and (local.get $w) (i32.const 7)))))
    (i32.const 6)))

;; $c_quark(w) -> i32: 1 when w is one of the sixteen and holds two of its three colour places (NUCLEUS.md B3).
;;   w: any i32. Reads and writes nothing.
(func $c_quark (param $w i32) (result i32)
  (i32.and
    (i32.lt_u (local.get $w) (i32.const 16))
    (i32.eq (i32.popcnt (i32.and (local.get $w) (i32.const 7))) (i32.const 2))))

;; $c_shut(w0, w1, w2) -> i32: THE CLOSING RULE. 1 when the three are quarks and their empty places are the three
;; places, one of each colour (NUCLEUS.md B3; referee `closes`).
;;   w0, w1, w2: any i32. Reads and writes nothing.
(func $c_shut (param $w0 i32) (param $w1 i32) (param $w2 i32) (result i32)
  (i32.and
    (i32.and (i32.and (call $c_quark (local.get $w0)) (call $c_quark (local.get $w1))) (call $c_quark (local.get $w2)))
    (i32.eq
      (i32.and
        (i32.or
          (i32.or (i32.xor (local.get $w0) (i32.const 7)) (i32.xor (local.get $w1) (i32.const 7)))
          (i32.xor (local.get $w2) (i32.const 7)))
        (i32.const 7))
      (i32.const 7))))

;; $c_sum(z, a) -> i32: build a nucleus word by word, z protons and then a - z neutrons, each set by the closing
;; rule (NUCLEUS.md B4; referee `nucleus`).
;;   z: protons. a: nucleons, 1 to 512, z of them at the most.
;; Result: (six times the charge << 16) | the count of words, or -1 out of range or at a set that does not close.
;; The two fit: 6 x 512 and 3 x 512 are under 2^15. Reads and writes nothing.
(func $c_sum (param $z i32) (param $a i32) (result i32)
  (local $i i32) (local $q i32) (local $n i32) (local $w1 i32)
  (if (i32.or (i32.lt_s (local.get $a) (i32.const 1)) (i32.gt_s (local.get $a) (i32.const 512)))
    (then (return (i32.const -1))))
  (if (i32.or (i32.lt_s (local.get $z) (i32.const 0)) (i32.gt_s (local.get $z) (local.get $a)))
    (then (return (i32.const -1))))
  ;; one pass lays one nucleon; the proton and the neutron differ in their second word alone, up 1 or down 1
  (block $done (loop $next
    (br_if $done (i32.ge_s (local.get $i) (local.get $a)))
    (local.set $w1 (select (i32.const 13) (i32.const 5) (i32.lt_s (local.get $i) (local.get $z))))
    (if (i32.eqz (call $c_shut (i32.const 14) (local.get $w1) (i32.const 3))) (then (return (i32.const -1))))
    (local.set $q
      (i32.add (local.get $q)
        (i32.add (i32.add (call $c_q6 (i32.const 14)) (call $c_q6 (local.get $w1))) (call $c_q6 (i32.const 3)))))
    (local.set $n (i32.add (local.get $n) (i32.const 3)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $next)))
  (i32.or (i32.shl (local.get $q) (i32.const 16)) (local.get $n)))

;; $c_count(z, a) -> i32: what a nucleus weighs, its count of words over the proton's three (NUCLEUS.md B4; referee
;; `count`). The molecule's law calls it for its masses.
;;   z, a: as $c_sum. Result: the count, or -1 when the sum refuses. Reads and writes nothing.
(func $c_count (param $z i32) (param $a i32) (result i32)
  (local $s i32)
  (local.set $s (call $c_sum (local.get $z) (local.get $a)))
  (if (i32.lt_s (local.get $s) (i32.const 0)) (then (return (i32.const -1))))
  (i32.div_u (i32.and (local.get $s) (i32.const 0xFFFF)) (i32.const 3)))

;; $c_init() (export "c_init"): nothing stands (NUCLEUS.md B5; referee `Closed3::init`). Writes $SET3's 64 bytes, 0.
(func $c_init (export "c_init")
  (local $o i32)
  ;; eight stores of eight bytes
  (block $done (loop $next
    (br_if $done (i32.ge_u (local.get $o) (i32.const 64)))
    (i64.store (i32.add (global.get $SET3) (local.get $o)) (i64.const 0))
    (local.set $o (i32.add (local.get $o) (i32.const 8)))
    (br $next))))

;; $c_word(w) -> i32 (export "c_word"): six times the charge of one word (NUCLEUS.md B5; referee `Closed3::word`).
;;   w: the word. Result: -6 to 6; -99 and a refusal of code 1 outside 0 to 15. Writes nothing but a refusal.
(func $c_word (export "c_word") (param $w i32) (result i32)
  (if (i32.ge_u (local.get $w) (i32.const 16)) (then (return (call $c_refuse (i32.const 1) (i32.const -99)))))
  (call $c_q6 (local.get $w)))

;; $c_stand(q, n): lay what stands: the charge and the count of words, and nothing else yet (NUCLEUS.md B5).
;;   q: six times the charge. n: words. Writes q6 @0, words @4; leptons @8, row1 @12, over @32, over_mev @40 to 0.
(func $c_stand (param $q i32) (param $n i32)
  (i32.store offset=0 (global.get $SET3) (local.get $q))  ;; q6
  (i32.store offset=4 (global.get $SET3) (local.get $n))  ;; words
  (i32.store offset=8 (global.get $SET3) (i32.const 0))  ;; leptons
  (i32.store offset=12 (global.get $SET3) (i32.const 0))  ;; row1
  (f64.store offset=32 (global.get $SET3) (f64.const 0.0))  ;; over
  (f64.store offset=40 (global.get $SET3) (f64.const 0.0)))  ;; over_mev

;; $c_close(w0, w1, w2) -> i32 (export "c_close"): close three words into one set (NUCLEUS.md B5; referee
;; `Closed3::close`).
;;   w0, w1, w2: the words. Result: 1, and the set stands; 0 and a refusal of code 2 when it is open.
(func $c_close (export "c_close") (param $w0 i32) (param $w1 i32) (param $w2 i32) (result i32)
  (if (i32.eqz (call $c_shut (local.get $w0) (local.get $w1) (local.get $w2)))
    (then (return (call $c_refuse (i32.const 2) (i32.const 0)))))
  (call $c_stand
    (i32.add (i32.add (call $c_q6 (local.get $w0)) (call $c_q6 (local.get $w1))) (call $c_q6 (local.get $w2)))
    (i32.const 3))
  (i32.const 1))

;; $c_nucleus(z, a) -> i32 (export "c_nucleus"): build a nucleus, find it in S3's table by what was formed, and read
;; what the declared mass leaves over the count (NUCLEUS.md B5; referee `Closed3::nucleus`).
;;   z: protons. a: nucleons. Result: 1; 0 and a refusal of code 3 out of range.
;; Reads $NUC3. Writes $SET3's words but refusals and why.
;; Must not break: the row is matched on q6 / 6 and words / 3; over = mass_u - f64(words / 3), then times u_mev.
(func $c_nucleus (export "c_nucleus") (param $z i32) (param $a i32) (result i32)
  (local $s i32) (local $q i32) (local $n i32) (local $k i32) (local $p i32) (local $over f64)
  (local.set $s (call $c_sum (local.get $z) (local.get $a)))
  (if (i32.lt_s (local.get $s) (i32.const 0)) (then (return (call $c_refuse (i32.const 3) (i32.const 0)))))
  (local.set $q (i32.shr_u (local.get $s) (i32.const 16)))
  (local.set $n (i32.and (local.get $s) (i32.const 0xFFFF)))
  (call $c_stand (local.get $q) (local.get $n))
  ;; the electrons that bring the charge to nothing: each is word 0, six sixths under
  (i32.store offset=8 (global.get $SET3)
    (i32.div_s (local.get $q) (i32.sub (i32.const 0) (call $c_q6 (i32.const 0)))))  ;; leptons
  ;; S3's rows from 0 up; the first that holds this charge and this count
  (block $done (loop $next
    (br_if $done (i32.ge_u (local.get $k) (i32.load offset=0 (global.get $NUC3))))
    (local.set $p (i32.add (i32.add (global.get $NUC3) (i32.const 64)) (i32.shl (local.get $k) (i32.const 5))))
    (if (i32.and
          (i32.eq (i32.load offset=0 (local.get $p)) (i32.div_u (local.get $q) (i32.const 6)))
          (i32.eq (i32.load offset=4 (local.get $p)) (i32.div_u (local.get $n) (i32.const 3))))
      (then
        (local.set $over
          (f64.sub (f64.load offset=16 (local.get $p)) (f64.convert_i32_u (i32.div_u (local.get $n) (i32.const 3)))))
        (i32.store offset=12 (global.get $SET3) (i32.add (local.get $k) (i32.const 1)))  ;; row1
        (f64.store offset=32 (global.get $SET3) (local.get $over))  ;; over
        (f64.store offset=40 (global.get $SET3)
          (f64.mul (local.get $over) (f64.load offset=16 (global.get $NUC3))))  ;; over_mev
        (br $done)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $next)))
  (i32.const 1))

;; The readings (NUCLEUS.md B5): each gives one word of $SET3 and changes nothing.
;; $c_charge6 the charge in sixths; $c_words the count of words; $c_leptons the electrons; $c_refusals, $c_why.
(func $c_charge6 (export "c_charge6") (result i32) (i32.load offset=0 (global.get $SET3)))
(func $c_words (export "c_words") (result i32) (i32.load offset=4 (global.get $SET3)))
(func $c_leptons (export "c_leptons") (result i32) (i32.load offset=8 (global.get $SET3)))
(func $c_refusals (export "c_refusals") (result i32) (i32.load offset=16 (global.get $SET3)))
(func $c_why (export "c_why") (result i32) (i32.load offset=20 (global.get $SET3)))
;; $c_row() -> i32: S3's row, 0 to 9, or -1 for none.
(func $c_row (export "c_row") (result i32) (i32.sub (i32.load offset=12 (global.get $SET3)) (i32.const 1)))
;; $c_mass() -> f64: the mass in protons, f64(words) / 3.0.
(func $c_mass (export "c_mass") (result f64)
  (f64.div (f64.convert_i32_u (i32.load offset=4 (global.get $SET3))) (f64.const 3.0)))
;; $c_over() -> f64: the declared mass less the count, u. $c_over_mev() -> f64: the same in MeV.
(func $c_over (export "c_over") (result f64) (f64.load offset=32 (global.get $SET3)))
(func $c_over_mev (export "c_over_mev") (result f64) (f64.load offset=40 (global.get $SET3)))

;; $c_digest() -> i64 (export "c_digest"): FNV-1a 64 of $SET3's 64 bytes, low address first (referee
;; `Closed3::digest`).
(func $c_digest (export "c_digest") (result i64)
  (local $h i64) (local $o i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  ;; one pass takes one byte
  (block $done (loop $next
    (br_if $done (i32.ge_u (local.get $o) (i32.const 64)))
    (local.set $h
      (i64.mul
        (i64.xor (local.get $h) (i64.load8_u (i32.add (global.get $SET3) (local.get $o))))
        (i64.const 0x100000001b3)))
    (local.set $o (i32.add (local.get $o) (i32.const 1)))
    (br $next)))
  (local.get $h))
